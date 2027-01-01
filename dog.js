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
// top, bottom: default colours. sleeve: 'long' | 'short'. legs: 'long' | 'short'
const OUTFITS = {
  none: { name: 'ไม่ใส่ชุด' },
  casual: { name: 'เสื้อยืดยีนส์', top: '#d5584a', bottom: '#4c6f95', sleeve: 'short', legs: 'long', hat: 'none' },
  chef: { name: 'เชฟ', top: '#fdf8ec', bottom: '#4b4a5a', sleeve: 'long', legs: 'long', hat: 'chef' },
  doctor: { name: 'หมอ', top: '#fbfaf4', bottom: '#4f9d9a', sleeve: 'long', legs: 'long', coat: true, hat: 'none' },
  police: { name: 'ตำรวจ', top: '#3f5878', bottom: '#2c3a55', sleeve: 'short', legs: 'long', hat: 'police' },
  fire: { name: 'นักดับเพลิง', top: '#b98a45', bottom: '#8a6434', sleeve: 'long', legs: 'long', coat: true, hat: 'helmet', gearColor: '#c8402f' },
  builder: { name: 'ช่างก่อสร้าง', top: '#ef7c2b', bottom: '#4c6f95', sleeve: 'short', legs: 'long', hat: 'helmet', gearColor: '#f0b52c' },
  farmer: { name: 'ชาวสวน', top: '#b9443c', bottom: '#4c6f95', sleeve: 'long', legs: 'long', hat: 'straw', gearColor: '#7a3b22' },
  office: { name: 'พนักงานออฟฟิศ', top: '#3c4763', bottom: '#333b52', sleeve: 'long', legs: 'long', hat: 'none' },
  barista: { name: 'บาริสต้า', top: '#3a3138', bottom: '#57505a', sleeve: 'short', legs: 'long', hat: 'none' },
  beach: { name: 'เที่ยวทะเล', top: '#2f93a5', bottom: '#f0a63c', sleeve: 'short', legs: 'short', hat: 'straw', gearColor: '#c8402f' },
  hiker: { name: 'เดินป่า', top: '#d9772f', bottom: '#8a7a52', sleeve: 'long', legs: 'short', hat: 'cap', gearColor: '#5d7445' }
};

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
  const B0 = BREEDS[o.breed], dressed = o.view === 'up' && OUTFITS[o.outfit]?.top ? OUTFITS[o.outfit] : null, B = o.style === 'real' ? { ...B0, fat: B0.fat * .93, leg: 1 + (B0.leg - 1) * 1.1 + (o.view === 'up' ? .45 : o.view === 'stand' ? 0 : .2), snout: B0.snout, len: B0.len * .8 } : o.style === 'cute' ? { ...B0, leg: B0.leg * .74, fat: B0.fat * 1.02, len: B0.len * .6, snout: Math.min(8, B0.snout * .25), slim: 1.03 } : B0, c = o, real = o.style === 'real', cute = o.style === 'cute', W = (real ? 2.9 : cute ? 6 : 4.3) * (o.line || 1), id = 'd' + (drawDog.n = (drawDog.n || 0) + 1), K = o.scale || 1;
  const headOnly = o.view === 'head';
  let defs = '', box = [], clips = 0;
  // body deformation: depth, leg length, then length
  const D = p => { let [x, y, k] = p; if (y > 450) y = 450 + (y - 450) * B.fat; const knee = 450 + 190 * B.fat; if (y > knee) y = knee + (y - knee) * B.leg; x += B.len * ease((x - 440) / 190); return [x, y, k]; };
  // legs only: everything under the knee stretches, but the belly line must not
  const BD = p => { let [x, y, k] = p; if (y > 450) y = 450 + (y - 450) * B.fat; x += B.len * ease((x - 440) / 190); return [x, y, k]; };
  // head deformation: muzzle reach and cheek width
  const H = p => { if (real) { const q = (B.slim < .9 ? .88 : .94); return [285 + (p[0] - 285) * (p[1] > 190 ? q : 1), p[1], p[2]]; } let [x, y, k] = p; x -= B.snout * ease((330 - x) / 150) * Math.exp(-(((y - 275) / 75) ** 2)); if (y > 210) x = 285 + (x - 285) * (1 + (B.slim - 1) * ease((y - 210) / 100)); return [x, y, k]; };
  const pat = coat(c.pattern, c, c.seed || 1, D, K, o.view === 'up');
  defs += `<g id="${id}h">${pat.h}</g><g id="${id}s">${pat.s}</g>`;
  if (o.dapple) { const R = rng(41); let d = ''; for (let y = 40; y < 900; y += 74) for (let x = 20; x < 900; x += 86) if (R() > .45) d += path(blob(R, x + R() * 50, y + R() * 40, 12 + R() * 20, .3, 7)); defs += `<path id="${id}l" d="${d}" fill="#fff3cf" opacity=".26"/>`; }
  // short strokes that follow the coat, for the lifelike style
  const HR = rng(97), hairs = p => { const X = p.map(v => v[0]), Y = p.map(v => v[1]), x1 = Math.max(...X), y1 = Math.max(...Y); let d = '', e = ''; const g = B.fur ? 27 : 36;
    for (let y = Math.min(...Y); y < y1; y += g) for (let x = Math.min(...X); x < x1; x += g) { const a = x + HR() * g, b = y + HR() * g, l = (B.fur ? 15 : 9) + HR() * 12, s = 3 + HR() * 7, q = `M${r1(a)} ${r1(b)}q${r1(s * .2)} ${r1(l * .6)} ${r1(s)} ${r1(l)}q${r1(-s * .9 - 1.6)} ${r1(-l * .4)} ${r1(-s)} ${r1(-l)}z`; if (HR() > .42) d += q; else e += q; }
    return `<path d="${d}" fill="${SHADE}" opacity=".42"/><path d="${e}" fill="#fffaf0" opacity=".5"/>`; };
  const pelt = (p, open, soft = 1) => { if (!real) return p; const low = Math.max(...p.map(v => v[1])); return fur(p, B.curl ? 'curl' : 'tuft', (B.fur ? 30 : 24) + (soft < 1 ? 14 : 0), (B.curl ? 6 : B.fur ? 9 : 4) * (B.curl ? 1 : soft), v => v[1] < low - 62, [0, 1], open); };
  const clip = (d, inner) => { const n = id + 'c' + clips++; defs += `<clipPath id="${n}"><path d="${d}"/></clipPath>`; return `<g clip-path="url(#${n})">${inner}</g>`; };
  const fill = (p, col, op) => `<path d="${path(p)}" fill="${col}"${op ? ` opacity="${op}"` : ''}/>`;
  const edge0 = p => real ? fur(p, 'tuft', 34, 11) : p, shade = (p, op = .36) => fill(edge0(p), SHADE, real ? op * .8 : op);
  // one painted part: base, pattern, marking, shadow, all clipped to the part
  const part = (p, which, over, bare) => { const d = path(p); return clip(d, `<path d="${d}" fill="${c.base}"/>${bare || c.pattern === 'none' ? '' : `<use href="#${id + which}"/>`}${over}${real ? hairs(p) : ''}${o.dapple ? `<use href="#${id}l"/>` : ''}`); };
  const sil = []; // silhouettes, for the sticker edge
  const has = (...m) => m.includes(c.mark), second = c.second;
  const pink = '#d98a86';

  /* body */
  let body = '';
  const white = has('cheek', 'blaze', 'chest'), pose = headOnly ? 'head' : ['stand', 'up', 'sit'].includes(o.view) ? o.view : 'run';
  const shape = (p, col, over = '', w = W) => { sil.push(p); return contour(p, w) + clip(path(p), fill(p, col) + over); };
  // several shadow planes merged into one, so overlaps never get darker
  const shadeAll = (list, op = .36) => `<path d="${list.map(p => path(edge0(turn(p) > 0 ? p : p.slice().reverse()))).join('')}" fill="${SHADE}" opacity="${real ? op * .8 : op}"/>`;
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
    if (kind === 'bone') {
      const b = [[-70, -22], [-92, -50], [-126, -40], [-122, -8], [-138, 4], [-128, 36], [-96, 38], [-72, 18], [0, 14], [72, 18], [96, 38], [128, 36], [138, 4], [122, -8], [126, -40], [92, -50], [70, -22], [0, -16]];
      return shape(Q(b), '#fbf0d8', fill(Q([[-150, 12], [-100, 18], [-60, 2], [60, 0], [100, 14], [122, -12], [126, -60], [170, -40], [150, 60], [-150, 60]]), SHADE, .28)) + marks([[[-110, -30], [-102, -38], [-92, -36]], [[-118, 20], [-110, 26], [-100, 24]]], M);
    }
    return '';
  };

  if (!headOnly) {
    const up = pose === 'up', lifelike = real && pose === 'stand';
    // lifelike four-legged stance: deep chest, tucked belly, real leg length
    const RD = p => { let [x, y, k] = p; if (y > 400) y = 400 + (y - 400) * (1 + (B.fat - .93) * .9); if (y > 540) y = 540 + (y - 540) * B.leg; x += B.len * ease((x - 430) / 160); return [x, y, k]; };
    // upright torso: barrel width from belly depth, long breeds get a longer waist
    const U = p => { let [x, y, k] = p; x = 330 + (x - 330) * (real ? .9 : 1) * (1 + (B.fat - 1) * .9 + .13 * ease((y - 470) / 150) * (1 - .5 * ease((y - 740) / 80))); const w = Math.max(-30, B.len) * .55; y += w * ease((y - 480) / 200); const hip = 740 + w; if (y > hip) y = hip + (y - hip) * (1 + (B.leg - 1) * .6); return [x, y, k]; };
    const UT = p => { const q = U([470, 690]); return [q[0] + (p[0] - 660) * .96, q[1] + (p[1] - 420) * .96, p[2]]; }, TL = up ? UT : pose === 'sit' ? p => [(real ? 512 : 538) + (p[0] - 660) * .86, 730 + (p[1] - 420) * .86, p[2]] : lifelike ? p => { const q = RD([690, 345]); return [q[0] + (p[0] - 660) * .78, q[1] + (p[1] - 420) * .78, p[2]]; } : BD;
    const tuft = (p, step, amp, test) => real ? pelt(p) : B.curl ? fur(p, 'curl', step * .8, 9, test) : B.fur ? fur(p, 'tuft', step, amp, test) : p;
    /* tail */
    const tails = {
      plume: [[600, 372], [588, 318], [628, 262], [706, 222], [796, 204], [880, 190, 1], [890, 262], [856, 336], [790, 396], [690, 432]],
      bob: [[668, 400], [690, 352], [736, 334], [772, 356], [766, 402], [722, 446]],
      whip: [[650, 396], [716, 340], [752, 262], [748, 176], [770, 150, 1], [794, 200], [796, 282], [762, 360], [704, 430]],
      curl: [[628, 378], [622, 318], [664, 276], [722, 282], [748, 330], [728, 382], [682, 410]],
      pom: [[660, 392], [712, 340], [742, 286], [776, 300], [756, 362], [706, 430]]
    };
    let tail = tails[B.tail].map(TL); if (B.tail === 'plume' && B.fur) tail = fur(tail, 'tuft', 60, B.fur * .8, v => v[1] < TL([0, 385])[1], [1, -.4]);
    sil.push(tail);
    body += contour(tail, W) + part(tail, 's', (white && B.tail !== 'curl' ? (B.tail === 'whip' ? fill([[720, 120], [820, 120], [820, 226], [786, 214, 1], [774, 238], [756, 216, 1], [730, 226]].map(TL), second) : B.tail === 'plume' ? fill([[742, 150], [740, 222], [766, 256, 1], [750, 284], [780, 310, 1], [798, 294], [812, 326, 1], [846, 296], [900, 300], [920, 150]].map(TL), second) : '') : '')
      + shade((B.tail === 'plume' ? [[596, 388], [690, 384], [784, 350], [850, 290], [878, 200], [940, 200], [900, 420], [700, 470]] : B.tail === 'whip' ? [[776, 150], [772, 260], [738, 346], [680, 410], [720, 460], [840, 360], [820, 150]] : [[640, 420], [700, 398], [744, 360], [756, 310], [820, 320], [780, 460]]).map(TL)));
    if (B.tail === 'plume') body += marks([[[668, 340], [726, 318], [778, 280]], [[700, 380], [762, 350], [808, 304]], [[652, 300], [690, 276], [726, 262]]], TL);
    if (B.tail === 'curl') body += brush([[742, 340], [716, 372], [676, 366], [662, 334], [684, 312], [706, 330]].map(TL), W * 1.3);
    if (B.tail === 'pom') { const p = fur(Array.from({ length: 10 }, (_, i) => [776 + 62 * Math.cos(i * .628), 236 + 58 * Math.sin(i * .628)]).map(TL), 'curl', 46, 13); sil.push(p); body += contour(p, W) + part(p, 's', shade([[720, 282], [780, 276], [826, 220], [880, 200], [880, 320], [740, 330]].map(TL))) + brush([[752, 220], [766, 206], [782, 216], [778, 232]].map(TL), W); }

    // a limb behind the trunk has a full outline; one in front has an open line that melts into it
    const limb = (p, f, sock, planes, open, op = .36) => { const q = pelt(p.map(f), open, .5); sil.push(q); return (open ? '' : contour(q, W)) + part(q, 's', (white && sock ? fill(sock.map(f), second) : '') + shadeAll(planes.map(z => z.map(f)), op)) + (open ? brush(q, W * 1.55, INK, .42) : ''); };
    const toes = (x, y, f) => marks([[[x, y], [x + 5, y + 12], [x + 3, y + 27]], [[x + 22, y + 1], [x + 28, y + 14], [x + 25, y + 29]]], f, W * 1.05);
    const all = [[-900, -900], [1900, -900], [1900, 1900], [-900, 1900]];
    const held = o.hold && o.hold !== 'none' ? o.hold : '';
    const ff = [[250, 500], [182, 528], [146, 568], [120, 590], [86, 590], [70, 614], [88, 640], [124, 644], [168, 626], [262, 620], [320, 560]];
    const ffSock = [[40, 540], [170, 540], [182, 572, 1], [170, 590], [196, 612, 1], [180, 680], [40, 680]];
    const ffShade = [[[60, 628], [120, 626], [170, 604], [250, 590], [360, 540], [360, 680], [60, 680]]];
    const grip = BD([92, 604]), lift = () => (held ? prop(held, grip[0], grip[1] - (held === 'bone' ? 0 : 6), held === 'beer' ? -8 : held === 'bone' ? -66 : -12, .92) : '') + limb(ff, BD, ffSock, ffShade) + marks([[[82, 604], [90, 612], [92, 626]], [[100, 600], [110, 610], [111, 626]]], BD, W);

    /* clothes: shapes slightly larger than the body, in the same upright space */
    const fit = dressed && OUTFITS[o.outfit], kind = o.outfit, top = o.topColor || fit?.top, low = o.bottomColor || fit?.bottom;
    const cloth = (p, col, planes = [], over = '', open) => { const q = p.map(U); sil.push(q); return (open ? '' : contour(q, W)) + clip(path(q), fill(q, col) + over + `<path d="${planes.map(z => z.map(U)).map(z => path(turn(z) > 0 ? z : z.reverse())).join('')}" fill="${SHADE}" opacity=".32"/>`) + (open ? brush(q, W * 1.55, INK, .42) : ''); };
    const ink = (l, w = W * .9) => marks(l, U, w), flat = (p, col, op) => fill(p.map(U), col, op), dot = (x, y, s, col) => { const q = U([x, y]); return `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${s}" fill="${col}" stroke="${INK}" stroke-width="${r1(W * .7)}"/>`; };
    const band = (pts, w, col) => `<path d="${path(pts.map(U), false)}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
    // woven or printed surface, drawn in body space so it runs across every piece
    const weave = (() => { if (!fit) return ''; let s = '';
      if (kind === 'beach') { const R = rng(5); for (let y = 400, j = 0; y < 800; y += 62, j++) for (let x = 60 + (j % 2) * 38; x < 600; x += 76) { const a = R() * 6; for (let i = 0; i < 5; i++) s += `<circle cx="${r1(x + Math.cos(a + i * 1.2566) * 12)}" cy="${r1(y + Math.sin(a + i * 1.2566) * 12)}" r="9" fill="#fff3d6"/>`; s += `<circle cx="${x}" cy="${y}" r="6" fill="#ef7d5a"/>`; } }
      if (kind === 'farmer') for (let i = 0; i < 1000; i += 46) s += `<path d="M${i - 100} 300V1000" stroke="#3a1a22" stroke-width="13" opacity=".4"/><path d="M0 ${i + 300}H700" stroke="#3a1a22" stroke-width="13" opacity=".4"/><path d="M${i - 78} 300V1000M0 ${i + 322}H700" stroke="#ffe3b0" stroke-width="3" opacity=".7"/>`;
      if (kind === 'chef') return ''; return s; })();
    const glow = '#f4e36a', sleeveTop = kind === 'builder' ? '#fbf6ea' : kind === 'farmer' || kind === 'beach' ? top : top;
    const sleeveBand = pts => kind === 'fire' ? band(pts, 20, glow) + band(pts, 5, '#fffbe0') : '';
    const pantLegFar = () => fit.legs === 'long' ? cloth([[310, 680], [224, 684], [164, 722], [168, 786], [160, 818], [230, 832], [300, 818], [308, 780], [340, 730]], low, [[[250, 740], [256, 860], [360, 860], [360, 720]]], kind === 'fire' ? band([[140, 796], [230, 808], [320, 796]], 18, glow) : '') : cloth([[310, 680], [224, 684], [162, 722], [158, 776], [230, 792], [312, 776], [336, 730]], low, [[[256, 740], [256, 860], [360, 860], [360, 720]]]);
    const pants = () => (fit.legs === 'long' ? cloth([[140, 640], [146, 720], [194, 774], [272, 804], [342, 800], [336, 826], [410, 842], [490, 826], [492, 790], [524, 720], [530, 620], [340, 630]], low, [[[452, 620], [444, 740], [440, 860], [600, 860], [600, 620]], [[150, 740], [210, 772], [300, 790], [352, 760], [350, 830], [140, 830]]], kind === 'fire' ? band([[330, 800], [410, 814], [500, 800]], 18, glow) : '')
      : cloth([[140, 640], [146, 720], [194, 774], [272, 800], [330, 796], [420, 808], [506, 784], [526, 720], [530, 620], [340, 630]], low, [[[452, 620], [446, 740], [450, 860], [600, 860], [600, 620]]], kind === 'beach' ? band([[300, 780], [420, 792], [520, 768]], 9, '#fff3d6') : '')) + ink([[[372, 690], [350, 740], [344, 796]], [[440, 764], [466, 752], [490, 756]]]);
    const neckline = [[440, 350], [380, 430], [300, 455], [220, 430]];
    const shirt = () => { const sh = [[[452, 380], [452, 520], [470, 620], [446, 700], [380, 744], [380, 900], [620, 900], [620, 380]], [[140, 400], [206, 470], [290, 496], [384, 478], [448, 420], [500, 400], [440, 320], [160, 320]]];
      const side = [[186, 400], [166, 470], [146, 560], [138, 650]], back = [[530, 610], [514, 500], [476, 404]];
      const hem = fit.coat ? [[136, 740], [140, 806], [230, 826], [340, 828], [460, 814], [534, 786], [540, 700]] : [[146, 722], [240, 756], [340, 764], [450, 742], [524, 706]];
      let d = weave;
      if (kind === 'doctor') d += flat([[254, 380], [344, 380], [352, 560], [372, 860], [236, 860], [246, 560]], '#4f9d9a') + ink([[[254, 420], [248, 560], [236, 840]], [[344, 420], [352, 560], [372, 840]]]);
      if (kind === 'office') d += flat([[246, 380], [360, 380], [318, 620, 1], [300, 640, 1], [280, 600]], '#fbf8f0') + flat([[286, 470, 1], [318, 470, 1], [314, 496], [324, 590], [304, 626, 1], [284, 590], [294, 496]], '#c8402f') + ink([[[240, 430], [262, 540], [302, 640], [306, 760]], [[370, 440], [346, 550], [304, 640]]]);
      if (kind === 'builder') d += flat([[278, 380], [322, 380], [320, 800], [284, 800]], '#fbf6ea') + band([[120, 640], [240, 668], [340, 672], [460, 654], [560, 620]], 24, glow) + band([[222, 400], [214, 560], [210, 800]], 22, glow) + band([[392, 400], [404, 560], [404, 800]], 22, glow) + ink([[[278, 440], [282, 600], [284, 756]], [[322, 440], [320, 600], [320, 760]]]);
      if (kind === 'fire') d += band([[120, 600], [240, 626], [340, 630], [460, 612], [560, 580]], 24, glow) + band([[120, 600], [240, 626], [340, 630], [460, 612], [560, 580]], 6, '#fffbe0') + band([[120, 770], [240, 794], [340, 796], [460, 784], [560, 752]], 24, glow) + ink([[[304, 460], [306, 600], [306, 824]]], W * 1.4);
      if (kind === 'beach') d += flat([[250, 380], [350, 380], [330, 520, 1], [306, 600, 1], [280, 520]], c.mark === 'none' || c.mark === 'mask' ? c.base : second) + ink([[[244, 430], [272, 520], [304, 600], [308, 750]], [[362, 440], [336, 530], [306, 600]]], W * 1.2);
      if (kind === 'hiker') d += flat([[100, 380], [520, 380], [520, 500], [420, 540], [300, 552], [180, 530], [110, 500]], '#fbe2b4') + ink([[[304, 450], [306, 600], [306, 756]]], W * 1.5);
      if (kind === 'chef') d += ink([[[256, 448], [272, 560], [270, 756]]], W * 1.2);
      let s = cloth([...side, ...hem, ...back, ...neckline], top, sh, d);
      s += ink([[[176, 690], [206, 700], [240, 698]], [[420, 700], [450, 690], [476, 668]], [[170, 560], [190, 574], [214, 578]]]);
      if (kind === 'chef') s += [[298, 520], [298, 580], [298, 640], [298, 700], [350, 520], [352, 580], [352, 640], [350, 700]].map(b => dot(b[0], b[1], 8, '#4b4a5a')).join('');
      if (kind === 'police') s += ink([[[304, 460], [306, 600], [306, 750]]]) + cloth([[290, 462, 1], [318, 462, 1], [314, 484], [324, 570], [306, 604, 1], [288, 570], [298, 484]], '#26304a') + cloth([[196, 520, 1], [216, 534], [238, 520, 1], [240, 556], [217, 580, 1], [196, 556]], '#f2b632') + cloth([[140, 690], [240, 726], [340, 734], [450, 714], [530, 676], [530, 706], [450, 744], [340, 764], [240, 756], [142, 720]], '#2a2530') + cloth([[284, 726, 1], [328, 730, 1], [328, 768, 1], [284, 764, 1]], '#f2b632');
      if (kind === 'doctor') s += band([[236, 452], [240, 540], [290, 590], [340, 540], [372, 446]], W * 2.4, INK) + band([[290, 590], [292, 620], [286, 646]], W * 2.4, INK) + dot(285, 656, 15, '#c9d4d8') + cloth([[176, 660, 1], [232, 672, 1], [230, 722], [200, 726], [174, 712]], top) + band([[196, 650], [194, 690]], 7, '#c8402f');
      if (kind === 'hiker') s += [[[214, 420], [196, 520], [200, 640]], [[410, 430], [424, 530], [420, 650]]].map(z => band(z, 30 + W * 2, INK) + band(z, 28, '#5d7445') + band(z.map(v => [v[0] - 5, v[1]]), 4, '#a8bd84')).join('');
      if (kind === 'farmer') s += [[[226, 440], [236, 500], [240, 560]], [[394, 440], [378, 500], [366, 560]]].map(z => band(z, 28 + W * 2, INK) + band(z, 27, low)).join('') + cloth([[218, 540, 1], [388, 540, 1], [404, 660], [420, 756], [300, 776], [190, 752], [206, 650]], low, [[[372, 530], [382, 660], [380, 800], [460, 800], [440, 530]]]) + ink([[[256, 600], [258, 644], [300, 660]], [[300, 660], [344, 646], [348, 600]], [[256, 600], [300, 606], [348, 600]]]) + dot(238, 558, 9, '#f2b632') + dot(368, 558, 9, '#f2b632');
      if (kind === 'barista') s += cloth([[226, 480], [300, 498], [384, 480], [398, 600], [420, 780], [300, 804], [192, 776], [206, 600]], '#a5683c', [[[370, 470], [384, 640], [384, 820], [460, 820], [440, 470]]], '') + ink([[[248, 640], [250, 700], [300, 712]], [[300, 712], [350, 702], [354, 640]], [[248, 640], [300, 648], [354, 640]]]) + band([[226, 486], [222, 450], [232, 430]], 9, '#a5683c') + band([[384, 486], [396, 450], [400, 420]], 9, '#a5683c');
      if (kind === 'casual') s += dot(300, 590, 46, '#fff3d6') + flat([[278, 604], [300, 590], [324, 604], [318, 624], [300, 620], [284, 624]], INK) + [[272, 584], [290, 566], [312, 566], [330, 584]].map(b => flat([[b[0] - 8, b[1]], [b[0], b[1] - 10], [b[0] + 8, b[1]], [b[0], b[1] + 10]], INK)).join('');
      if (['police', 'office', 'farmer', 'beach', 'barista'].includes(kind)) { const col = kind === 'office' ? '#fbf8f0' : top; s += cloth([[214, 420], [246, 448], [300, 462, 1], [262, 506, 1], [204, 456]], col) + cloth([[402, 414], [360, 446], [306, 462, 1], [350, 504, 1], [420, 446]], col); }
      return s; };
    const farSleeve = held => { const L = fit.sleeve === 'long', sh = held ? [[[110, 560], [170, 590], [240, 540], [320, 540], [300, 700], [90, 700]]] : [[[160, 680], [184, 590], [250, 480], [340, 480], [280, 720]]];
      const pts = held ? (L ? [[256, 424], [190, 472], [158, 512], [126, 502], [110, 496], [94, 530], [78, 572], [102, 606], [150, 644], [208, 634], [284, 590]] : [[256, 424], [190, 466], [150, 508], [148, 560], [160, 628], [214, 636], [284, 590]]) : (L ? [[250, 424], [182, 472], [138, 536], [114, 600], [102, 636], [146, 656], [194, 644], [206, 606], [240, 570], [290, 520]] : [[250, 424], [182, 472], [134, 536], [118, 574], [166, 602], [218, 598], [240, 570], [290, 520]]);
      return cloth(pts, sleeveTop, sh, weave + sleeveBand(held ? [[130, 480], [116, 540], [90, 620]] : [[90, 606], [150, 624], [220, 616]])); };
    const nearSleeve = () => { const L = fit.sleeve === 'long'; return cloth(L ? [[424, 396], [492, 460], [514, 550], [476, 632], [404, 662], [350, 664], [336, 626], [342, 578], [378, 570], [400, 544], [402, 500], [392, 450]] : [[424, 396], [494, 460], [520, 560], [468, 584], [394, 566], [396, 500], [388, 450]], sleeveTop, [[[474, 420], [476, 540], [440, 600], [330, 632], [330, 700], [560, 700], [560, 420]]], weave + sleeveBand([[372, 560], [380, 620], [384, 680]]), true); };

    if (up) {
      /* standing on two legs */
      const g = U([64, 520]);
      body += limb([[310, 690], [232, 690], [178, 724], [182, 790], [180, 832], [140, 846], [112, 872], [128, 900], [200, 904], [262, 898], [284, 862], [296, 800], [330, 740]], U, [[90, 800], [200, 800], [222, 824, 1], [240, 806], [262, 826, 1], [320, 810], [320, 940], [90, 940]], [[[236, 740], [250, 800], [236, 850], [200, 888], [120, 890], [140, 940], [340, 940], [340, 740]]]) + toes(140, 866, U);
      if (dressed) body += pantLegFar();
      if (kind === 'hiker' && dressed) body += cloth([[450, 430], [548, 430], [590, 500], [592, 630], [550, 694], [450, 690]], '#5d7445', [[[540, 400], [552, 560], [520, 720], [640, 720], [640, 400]]]) + cloth([[462, 404], [500, 388], [566, 396], [586, 424], [566, 450], [480, 450]], '#d8b06a') + ink([[[520, 560], [556, 566], [586, 556]], [[556, 400], [546, 420], [554, 446]]]);
      body += held ? prop(held, g[0], g[1], held === 'beer' ? -4 : held === 'bone' ? -66 : -8, 1) : '';
      body += held ? limb([[250, 440], [196, 486], [160, 530], [130, 520], [106, 486], [70, 474], [38, 492], [34, 530], [58, 562], [100, 596], [150, 630], [204, 622], [270, 570]], U, [[20, 440], [110, 450], [124, 492, 1], [112, 520], [130, 552, 1], [104, 620], [20, 600]], [[[40, 548], [96, 556], [150, 596], [210, 574], [270, 500], [300, 660], [100, 660]]]) + marks([[[44, 500], [58, 504], [70, 500]], [[38, 522], [54, 528], [68, 524]]], U, W)
        : limb([[250, 440], [190, 480], [150, 540], [128, 600], [112, 650], [122, 684], [156, 692], [184, 670], [196, 620], [230, 570], [280, 520]], U, [[90, 620], [140, 614], [156, 634, 1], [170, 616], [210, 636], [200, 720], [90, 720]], [[[150, 690], [168, 640], [200, 560], [260, 480], [320, 520], [240, 720]]]) + marks([[[132, 664], [136, 674], [134, 686]], [[150, 664], [156, 676], [153, 688]]], U, W);
      if (dressed) body += farSleeve(held);
      let trunk = [[432, 300], [466, 400], [494, 500], [512, 610], [500, 710], [444, 772], [340, 796], [236, 778], [172, 716], [154, 620], [160, 520], [178, 430], [190, 340], [300, 300]].map(U);
      trunk = tuft(trunk, 48, (B.fur || 0) * .6, v => B.curl ? v[1] > 420 : B.allFur ? v[1] > 430 : (v[0] > 440 && v[1] > 520 && v[1] < 700) || (v[0] < 200 && v[1] > 560 && v[1] < 720));
      sil.push(trunk);
      body += contour(trunk, W) + part(trunk, 's', (white ? fill([[150, 360], [440, 360], [444, 430], [436, 500], [428, 560], [432, 640], [416, 730], [340, 820], [236, 800], [196, 720], [184, 640], [196, 560], [204, 500], [190, 460], [160, 430]].map(U), second) : '')
        + shadeAll([[[120, 400], [196, 474], [286, 502], [384, 484], [446, 430], [540, 400], [440, 280], [150, 300]], [[452, 400], [448, 520], [466, 620], [440, 704], [380, 752], [290, 776], [200, 740], [200, 860], [600, 860], [600, 400]]].map(z => z.map(U))));
      body += marks([[[300, 520], [306, 540], [302, 560]], [[276, 528], [280, 542], [278, 556]], [[246, 742], [290, 760], [336, 760]]], U);
      if (B.curl) body += marks([[[240, 620], [254, 606], [270, 618], [264, 634]], [[350, 700], [364, 686], [380, 698], [374, 714]], [[210, 690], [224, 678], [238, 690], [232, 704]]], U, W * 1.1);
      body += limb([[372, 670], [350, 740], [356, 800], [340, 838], [300, 850], [276, 874], [292, 902], [366, 908], [440, 904], [466, 874], [472, 810], [502, 740], [498, 660]], U, [[260, 800], [372, 800], [392, 824, 1], [412, 806], [436, 828, 1], [520, 810], [520, 940], [260, 940]], [[[440, 660], [426, 760], [420, 840], [384, 888], [290, 892], [300, 940], [540, 940], [540, 660]]], true) + toes(308, 870, U);
      if (dressed) body += pants() + shirt();
      body += limb([[436, 410], [486, 470], [502, 550], [466, 622], [400, 650], [340, 652], [304, 634], [302, 602], [334, 588], [378, 580], [410, 548], [412, 500], [400, 460]], U, [[280, 560], [352, 560], [366, 590, 1], [356, 606], [376, 628, 1], [360, 680], [280, 680]], [[[470, 420], [472, 540], [440, 596], [380, 624], [310, 628], [320, 690], [540, 690], [540, 420]]], true) + marks([[[306, 612], [318, 616], [330, 614]], [[310, 630], [322, 633], [334, 630]]], U, W);
      if (dressed) body += nearSleeve();
    } else if (pose === 'sit') {
      const I = p => p, X = p => [330 + (p[0] - 330) * (1 + (B.fat - 1) * .9) * (real ? .92 : 1), p[1], p[2]];
      let trunk = [[432, 290], [474, 380], [526, 470], [562, 570], [574, 680], [540, 764], [440, 796], [300, 790], [222, 744], [194, 640], [176, 540], [164, 460], [180, 370], [300, 300]].map(X);
      trunk = tuft(trunk, 48, (B.fur || 0) * .6, v => B.curl || B.allFur ? v[1] > 400 : v[0] < 215 && v[1] > 440 && v[1] < 640); sil.push(trunk);
      body += contour(trunk, W) + part(trunk, 's', (white ? fill([[140, 340], [440, 340], [440, 430], [420, 480, 1], [404, 500], [390, 560], [420, 700], [380, 840], [200, 840], [196, 640], [200, 540], [176, 470]].map(X), second) : '')
        + shadeAll([[[120, 400], [196, 474], [286, 502], [384, 484], [446, 430], [540, 420], [440, 280], [150, 300]], [[462, 400], [500, 520], [520, 660], [480, 760], [200, 760], [240, 840], [660, 840], [640, 400]], [[250, 560], [300, 540], [310, 800], [240, 800]]].map(z => z.map(X))));
      body += marks([[[300, 530], [306, 550], [302, 570]], [[262, 524], [268, 540], [264, 556]]], X);
      const sockS = y => [[100, y], [230, y], [250, y + 24, 1], [270, y + 6], [292, y + 26, 1], [420, y], [420, 900], [100, 900]];
      body += limb([[202, 510], [204, 620], [206, 700], [200, 766], [166, 790], [162, 816], [186, 832], [248, 830], [270, 808], [272, 720], [284, 620], [292, 520]], X, sockS(700), [[[262, 520], [250, 700], [236, 790], [180, 816], [200, 860], [320, 860], [320, 520]]], true) + toes(186, 796, X);
      body += limb([[462, 540], [424, 620], [426, 720], [396, 780], [352, 802], [346, 828], [380, 844], [480, 846], [566, 830], [604, 760], [596, 660], [552, 570]], X, [[300, 776], [470, 776], [490, 800, 1], [510, 790], [530, 816, 1], [640, 810], [640, 900], [300, 900]], [[[520, 560], [548, 660], [530, 760], [440, 800], [360, 826], [380, 880], [660, 880], [660, 540]]], true) + toes(370, 808, X);
      body += limb([[342, 470], [310, 560], [304, 660], [300, 762], [266, 790], [262, 818], [286, 836], [348, 836], [374, 816], [376, 740], [392, 640], [420, 560], [432, 480]], X, sockS(700).map(v => [v[0] + 120, v[1], v[2]]), [[[420, 480], [376, 620], [350, 760], [336, 806], [280, 822], [290, 880], [460, 880], [480, 480]]], true) + toes(286, 800, X);
    } else if (lifelike) {
      const R4 = y => [[200, y], [560, y], [590, y + 22, 1], [620, y + 4], [650, y + 28, 1], [680, y + 8], [760, y], [760, 900], [200, 900]], paw = (x, y) => toes(x, y, RD);
      const back1 = [[256, 440], [286, 520], [298, 600], [296, 690], [290, 726], [262, 746], [258, 766], [282, 776], [330, 776], [348, 758], [348, 690], [358, 600], [366, 490]];
      body += limb([[556, 420], [556, 500], [586, 552], [598, 606], [580, 684], [566, 728], [540, 748], [538, 766], [560, 776], [610, 774], [626, 752], [634, 690], [652, 604], [642, 540], [664, 460]], RD, R4(630), [all], false, .42);
      if (held) { const h = RD([150, 520]); body += prop(held, h[0], h[1], held === 'beer' ? -8 : held === 'bone' ? -66 : -12, .74) + limb([[300, 420], [240, 470], [196, 500], [166, 492], [136, 494], [122, 516], [134, 542], [166, 550], [206, 548], [270, 530], [340, 480]], RD, [[90, 440], [200, 460], [206, 500, 1], [196, 520], [210, 560, 1], [90, 600]], [[[120, 536], [180, 532], [250, 506], [340, 440], [340, 600], [120, 600]]]); }
      else body += limb(back1, RD, R4(620), [[[330, 440], [330, 640], [320, 740], [270, 766], [280, 800], [400, 800], [400, 440]]], false, .36) + paw(276, 752);
      const trunk = pelt([[336, 190], [384, 264], [440, 300], [520, 316], [610, 312], [682, 334], [718, 392], [706, 460], [650, 486], [570, 498], [470, 532], [380, 548], [306, 520], [256, 456], [232, 380], [214, 300], [212, 230]].map(RD)); sil.push(trunk);
      body += contour(trunk, W) + part(trunk, 's', (white ? fill(edge0([[180, 200], [290, 260], [352, 330], [356, 400], [340, 460], [400, 520], [500, 500], [620, 470], [620, 560], [300, 600], [200, 480]]).map(RD), second) : '')
        + shadeAll([[[340, 180], [370, 270], [392, 340], [372, 400], [330, 396], [260, 372], [200, 330], [200, 200]], [[380, 430], [470, 450], [560, 420], [640, 400], [720, 380], [780, 420], [760, 600], [300, 600], [270, 500], [320, 490]]].map(z => z.map(RD)))
        + marks([[[262, 420], [276, 450], [298, 470]], [[290, 400], [300, 432], [322, 456]], [[440, 340], [470, 352], [500, 354]], [[520, 372], [556, 382], [590, 376]], [[470, 470], [500, 480], [530, 476]]], RD, W));
      body += limb([[624, 340], [588, 420], [590, 482], [624, 532], [652, 574], [660, 614], [648, 690], [636, 738], [608, 760], [606, 780], [628, 790], [682, 788], [698, 766], [700, 700], [716, 616], [704, 560], [722, 480], [724, 396]], RD, R4(600), [[[690, 340], [690, 460], [668, 540], [690, 600], [680, 700], [664, 770], [610, 782], [620, 820], [800, 820], [800, 340]]], true) + paw(626, 766);
      body += limb([[412, 372], [384, 450], [380, 540], [386, 620], [382, 700], [376, 742], [348, 766], [344, 786], [368, 796], [420, 794], [438, 774], [436, 700], [444, 610], [460, 530], [474, 450], [466, 380]], RD, R4(620), [[[450, 370], [440, 480], [420, 600], [416, 720], [400, 780], [350, 786], [360, 830], [540, 830], [540, 370]]], true) + paw(364, 772);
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

  /* collar and bandana sit between body and head */
  const neck = [[166, 366], [194, 416], [256, 449], [330, 446], [398, 402], [436, 336]].map(H);
  let gear = '';
  if (c.gear === 'collar' || c.gear === 'bandana') {
    const a = sample(neck, false, 8), t = 15, L = a.map((v, i) => { const m = normal(a, i); return [v[0] + m[0] * t, v[1] + m[1] * t]; }), R = a.map((v, i) => { const m = normal(a, i); return [v[0] - m[0] * t, v[1] - m[1] * t]; }).reverse();
    const d = poly(L.concat(R)); sil.push(Object.assign(L.concat(R), { head: true }));
    if (c.gear === 'bandana') {
      const k = [[176, 420], [250, 462], [350, 458], [420, 410], [388, 500], [322, 590, 1], [268, 560], [212, 500]].map(H); sil.push(Object.assign(k, { head: true }));
      const dots = []; for (let y = 440, j = 0; y < 600; y += 30, j++) for (let x = 180 + (j % 2) * 20; x < 440; x += 40) dots.push(`<circle cx="${x}" cy="${y}" r="6.5" fill="#fff6e4"/>`);
      gear += contour(k, W) + clip(path(k), fill(k, c.gearColor) + dots.join('') + shade([[150, 420], [270, 478], [360, 470], [430, 410], [460, 420], [340, 640], [318, 560], [350, 500], [250, 496], [170, 450]].map(H)));
    }
    gear += `<path d="${d}" fill="${c.gearColor}" stroke="${INK}" stroke-width="${W * 1.3}" stroke-linejoin="round"/>` + brush(neck.slice(1, 4).map(v => [v[0], v[1] + 4]), 5, '#ffffff').replace('/>', ' opacity=".45"/>');
    if (c.gear === 'collar') { const q = H([278, 486]); gear += `<circle cx="${r1(q[0])}" cy="${q[1]}" r="17" fill="#f2b632" stroke="${INK}" stroke-width="${W * 1.1}"/><path d="M${r1(q[0] - 8)} ${q[1] - 4}a10 10 0 0 1 9-6" fill="none" stroke="#fff3c9" stroke-width="4" stroke-linecap="round"/>`; sil.push([[q[0] - 18, q[1]], [q[0], q[1] + 18], [q[0] + 18, q[1]], [q[0], q[1] - 18]].map(v => v)); sil[sil.length - 1].head = true; }
  }

  /* head */
  let head = '';
  let skull = [[226, 124], [278, 114], [334, 122], [396, 150], [428, 200], [450, 262], [440, 336], [394, 396], [318, 436], [240, 432], [178, 390], [140, 326], [126, 262], [140, 198], [176, 148]].map(H);
  if (real) { const s = [[238, 126], [288, 118], [342, 130], [388, 166], [414, 220], [432, 284], [412, 350], [368, 400], [308, 428], [254, 428], [196, 398], [162, 344], [148, 282], [162, 218], [190, 164]].map(H); skull = fur(s, B.curl ? 'curl' : 'tuft', B.fur ? 34 : 28, B.fur ? 15 : B.curl ? 8 : 4, v => v[1] > 215 || B.curl); }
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
  const back = ears.back || [], front = ears.front || [];
  sil.push(...[skull, ...back, ...front].map(p => Object.assign(p, { head: true })));
  head += back.concat([skull]).map(p => contour(p, W)).join('');
  back.forEach((p, i) => { head += part(p, 'h', i ? shade([[338, 30], [392, 90], [400, 220], [470, 220], [440, 20]].map(E(366, 165)), .3) : '') + fill(ears.inner[i], has('mask') ? '#8c5f55' : '#f6e6cf') + fill(ears.dark[i], B.ear === 'bat' ? '#c98684' : '#8a5a4c'); });
  const face = real ? {
    cheek: [[120, 300], [166, 262], [196, 252], [226, 264], [250, 240], [278, 264], [308, 248], [352, 252], [400, 276], [460, 300], [470, 470], [110, 470]],
    blaze: [[242, 90], [268, 90], [266, 180], [284, 244], [326, 290], [352, 340], [384, 470], [146, 470], [168, 340], [194, 290], [230, 244], [246, 180]],
    mask: [[194, 262], [250, 244], [308, 262], [340, 310], [326, 384], [252, 412], [194, 384], [170, 310]],
    chest: [[190, 296], [250, 290], [322, 296], [344, 350], [340, 470], [160, 470], [172, 350]]
  }[c.mark] : {
    cheek: [[60, 236], [140, 244], [176, 226], [222, 208], [270, 226], [322, 214], [376, 206], [410, 220, 1], [418, 234], [444, 238, 1], [440, 262], [520, 280], [480, 480], [100, 480], [40, 340]],
    blaze: [[214, 90], [254, 90], [246, 150], [242, 196], [276, 226], [330, 242], [372, 280], [384, 340], [420, 480], [100, 480], [40, 340], [60, 246], [150, 240], [196, 210], [214, 150]],
    mask: [[60, 232], [150, 236], [196, 214], [246, 216], [292, 236], [336, 262], [350, 320], [320, 390], [270, 424], [200, 420], [120, 350]]
  }[c.mark];
  const nose = H([B.flat ? 208 : 192, B.flat ? 250 : 246]);
  const ex = real ? 0 : -B.snout * .25;
  if (real) {
  /* lifelike face: near-frontal skull with a modelled muzzle */
  const MZ = p => { const f = B.flat; return [250 + (p[0] - 250) * (f ? 1.16 : B.slim < .9 ? .88 : 1), 262 + (p[1] - 262) * (f ? .84 : B0.snout > 28 ? 1.1 : 1) - (f ? 8 : 0), p[2]]; };
  let over = face ? fill(edge0(face.map(MZ)), second) : '';
  if (c.mark === 'cheek') over += fill([[198, 196], [210, 190], [218, 202], [206, 212]], second) + fill([[296, 190], [310, 186], [318, 200], [302, 208]], second);
  over += shadeAll([[[372, 120], [384, 220], [392, 290], [372, 350], [318, 392], [252, 408], [196, 380], [160, 320], [120, 330], [180, 480], [480, 480], [500, 120]]], .34) + shade([[322, 262], [342, 300], [338, 346], [306, 392], [352, 380], [380, 330], [370, 276]], .2) + shade([[238, 150], [250, 200], [244, 246], [256, 246], [262, 200], [256, 150]], .14)
    + shade([[176, 236], [200, 212], [232, 230], [226, 262], [196, 256]], .16) + shade([[278, 232], [304, 208], [340, 226], [334, 254], [290, 258]], .16);
  head += part(skull, 'h', over);
  const mouth = [[190, 322, 1], [220, 338], [250, 328], [286, 338], [328, 312, 1], [316, 356], [286, 388], [250, 394], [214, 372]].map(MZ);
  if (c.mouth === 'smile') head += brush([[184, 316], [200, 334], [228, 336], [250, 320]].map(MZ), W * 1.9) + brush([[250, 320], [276, 338], [312, 334], [334, 306]].map(MZ), W * 1.9) + marks([[[222, 356], [250, 364], [280, 356]]], MZ, W);
  else head += contour(mouth, W * .8) + clip(path(mouth), fill(mouth, '#5a2336') + fill([[214, 352], [250, 342], [290, 350], [304, 400], [250, 420], [206, 400]].map(MZ), '#e27f80') + fill([[250, 346], [300, 350], [310, 420], [250, 420], [262, 380]].map(MZ), '#bf5a66', .7) + brush([[250, 350], [254, 370], [250, 390]].map(MZ), W, '#a8475a')
    + [[[204, 326, 1], [216, 334, 1], [210, 348, 1]], [[304, 328, 1], [318, 318, 1], [312, 344, 1]]].map(z => fill(z.map(MZ), '#fffaf0')).join('')) + brush([[182, 312], [198, 332], [224, 340], [250, 320]].map(MZ), W * 1.6) + brush([[250, 320], [280, 342], [314, 326], [338, 300]].map(MZ), W * 1.6);
  head += brush([[250, 302], [251, 312], [250, 324]].map(MZ), W * 1.3) + marks([[[290, 250], [324, 274], [338, 302]], [[214, 252], [190, 278], [180, 306]], [[254, 142], [252, 168], [254, 196]], [[400, 290], [404, 316], [392, 344]], [[372, 330], [374, 354], [360, 376]], [[166, 300], [172, 326], [186, 348]], [[330, 392], [318, 404], [300, 412]]], v => v, W);
  head += [[206, 308], [216, 318], [204, 320], [292, 308], [304, 316], [290, 320]].map(MZ).map(v => `<circle cx="${r1(v[0])}" cy="${r1(v[1])}" r="1.9" fill="${INK}"/>`).join('');
  const NZ = [[220, 276], [234, 264], [264, 264], [280, 275], [272, 296], [250, 305], [229, 297]].map(MZ);
  head += contour(NZ, W * .6) + clip(path(NZ), fill(NZ, '#2b1b22') + fill([[228, 274], [240, 267], [262, 267], [272, 273], [250, 277]].map(MZ), '#8d7b88') + fill([[230, 288], [238, 282], [244, 290], [236, 296]].map(MZ), '#0d070a') + fill([[258, 290], [264, 282], [272, 287], [264, 296]].map(MZ), '#0d070a'));
  const lid = (x, y, s, open) => { const A = l => l.map(v => [x + v[0] * s, y + v[1]]); if (!open) return brush(A([[-20, 4], [-4, -8], [18, 3]]), W * 2.4) + brush(A([[-14, -8], [0, -17], [16, -8]]), W);
    const e = A([[-19, 3, 1], [-8, -10], [8, -11], [19, 1, 1], [8, 9], [-7, 10]]); return contour(e, W * 1.1) + clip(path(e), fill(e, '#f6ead6') + `<circle cx="${x}" cy="${y - 1}" r="11.5" fill="#6b3a22"/><circle cx="${x}" cy="${y - 1}" r="6.8" fill="#170c11"/><circle cx="${x - 4}" cy="${y - 5}" r="3.3" fill="#fff"/>` + fill(A([[-22, -14], [22, -14], [20, -4], [0, -7], [-20, -2]]), INK, .55)) + brush(A([[-20, 4], [-8, -11], [8, -12], [22, 0]]), W * 2.1) + brush(A([[-14, -17], [0, -21], [16, -14]]), W); };
  head += lid(203, 232, -1, c.eyes === 'open') + lid(304, 228, 1, c.eyes !== 'happy');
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
  const eye = (x, y, w) => { const p = [[x - w, y + 2], [x - w * .6, y - w * .95], [x + w * .3, y - w * 1.1], [x + w, y - w * .1], [x + w * .5, y + w * .95], [x - w * .5, y + w * .95]]; return fill(p, '#24131b') + `<circle cx="${x - w * .25}" cy="${y - w * .4}" r="${w * .34}" fill="#fff"/><circle cx="${x + w * .35}" cy="${y + w * .45}" r="${w * .17}" fill="#fff" opacity=".8"/>`; };
  const lineOn = lum(c.base) < .07 && c.mark !== 'cheek' ? '#fff1dc' : INK;
  const shutL = brush([[150, 228], [166, 212], [190, 216]].map(v => [v[0] + ex, v[1]]), W * 2, lineOn), shutR = brush([[262, 220], [284, 200], [318, 204]], W * 2, lineOn);
  const dy = B.flat ? 4 : 0;
  if (c.eyes === 'open' || c.eyes === 'wink') head += (lineOn !== INK ? `<circle cx="292" cy="${210 + dy}" r="23" fill="${lineOn}"/>` : '') + (c.eyes === 'open' ? (lineOn !== INK ? `<circle cx="${168 + ex}" cy="${216 + dy}" r="18" fill="${lineOn}"/>` : '') + eye(168 + ex, 216 + dy, cute ? 19 : 14) : shutL) + eye(292, 210 + dy, cute ? 25 : 18);
  else head += shutL + shutR;
  if (!B.curl) head += marks([[[404, 300], [416, 318], [412, 340]], [[386, 318], [396, 334], [392, 352]], [[368, 332], [376, 346], [372, 360]]], H);
  if (cute) head += [[134, 262, 17], [338, 250, 26]].map(b => { const q = H(b); return `<ellipse cx="${r1(q[0])}" cy="${q[1]}" rx="${b[2]}" ry="${r1(b[2] * .55)}" fill="#ee7f78" opacity=".55"/>`; }).join('');
  }
  if (c.glasses) {
    const l = [[132, 200], [200, 192], [204, 226], [180, 244], [146, 240]].map(v => [v[0] + ex, v[1]]), r = [[236, 190], [340, 178], [342, 222], [306, 246], [254, 238]];
    if (real) head += '<g transform="translate(18 16)">';
    head += `<path d="M${200 + ex} 200Q218 190 238 198" fill="none" stroke="${INK}" stroke-width="9"/><path d="M338 192L424 178" stroke="${INK}" stroke-width="10"/>` + [l, r].map(p => fill(p, c.gearColor) .replace('/>', ` stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`) + clip(path(p), `<path d="${path(p)}" fill="#1d1220" opacity=".72"/><path d="M${p[0][0] + 14} 260l46-90h16l-46 90z" fill="#fff" opacity=".45"/>`)).join('');
    if (real) head += '</g>';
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
  front.forEach((p, i) => { head += contour(p, W) + part(p, 'h', (has('mask') ? fill(p, second) : '') + (i ? shade([[420, 236], [470, 250], [520, 250], [560, 200], [570, 340], [440, 330]], .36) : shade([[40, 236], [90, 234], [150, 190], [170, 230], [90, 290], [40, 280]], .36)) + (B.ear === 'drop' ? `<path d="${path(p)}" fill="${c.third}" opacity=".22"/>` : ''), c.pattern === 'saddle'); });

  if (hat && !back.length) head += hat;

  if (o.only) { // just the item, for the picker
    const item = o.only === 'hold' ? (sil.length = 0, prop(o.hold, 0, 0, 0, 1)) : hat, b = (o.only === 'hold' ? sil : sil.filter(p => p.item)).flatMap(p => sample(p, true, 20));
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
const drawItem = (kind, value, color) => drawDog({ breed: 'shiba', ...BREEDS.shiba.set, view: 'head', gear: 'none', gearColor: color, line: 1.3, [kind]: value, only: kind });
