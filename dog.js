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
  const tan = i => { if (at(i)[2]) return null; const d = sub(at(i + 1), at(i - 1)), l = len(d); return [d[0] / l, d[1] / l]; };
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
// Silhouette line that is heavier on the lower right, away from the light.
function contour(p, w) {
  const s = sample(p, true, 7), area = s.reduce((t, v, i) => { const b = s[(i + 1) % s.length]; return t + v[0] * b[1] - b[0] * v[1]; }, 0), sg = area > 0 ? 1 : -1;
  const o = s.map((v, i) => { const m = normal(s, i, true), k = Math.max(0, (m[0] * .5 + m[1] * .85) * sg) * w * 1.1; return [v[0] + m[0] * sg * k, v[1] + m[1] * sg * k]; });
  return `<path d="${path(p)}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w * 1.5)}" stroke-linejoin="round"/><path d="${poly(o)}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w * .8)}" stroke-linejoin="round"/>`;
}
// Resample an outline into fur tufts ('tuft') or curls ('curl') wherever test(point) is true.
function fur(p, kind, step, amp, test = () => true, flow = [0, 1]) {
  const s = sample(p, true, 4), area = s.reduce((t, v, i) => { const b = s[(i + 1) % s.length]; return t + v[0] * b[1] - b[0] * v[1]; }, 0), sg = area > 0 ? 1 : -1;
  const k = Math.round(step / 4), N = Math.max(6, Math.round(s.length / k)), out = [];
  for (let j = 0; j < N; j++) {
    const i = Math.floor(j * s.length / N), v = s[i], m = normal(s, i, true), nx = s[Math.floor((j + 1) * s.length / N) % s.length], along = (nx[0] - v[0]) * flow[0] + (nx[1] - v[1]) * flow[1] > 0;
    const h = Math.floor((j + (kind === 'curl' ? .5 : along ? .74 : .26)) * s.length / N) % s.length, q = s[h], mq = normal(s, h, true), amp2 = amp * [1, .6, .85, .5][j % 4];
    if (!test(v)) { out.push(v); continue; }
    if (kind === 'curl') out.push([v[0], v[1], 1], [q[0] + mq[0] * sg * amp, q[1] + mq[1] * sg * amp]);
    else out.push([v[0] - m[0] * sg * amp * .15, v[1] - m[1] * sg * amp * .15], [q[0] + mq[0] * sg * amp2, q[1] + mq[1] * sg * amp2, 1]);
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

/* ---------- coat patterns (1400 x 1000 field, clipped to each part) ---------- */
function blob(R, x, y, r, rough = .28, n = 8) { const a0 = R() * 6; return Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 2 * Math.PI, k = r * (1 - rough + R() * rough * 2); return [x + Math.cos(a) * k * 1.12, y + Math.sin(a) * k]; }); }
function coat(kind, c, seed, D, scale) {
  const R = rng(seed + 3), f = (d, o) => `<path d="${d}" fill="${c.third}"${o ? ` opacity="${o}"` : ''}/>`;
  let h = '', s = '';
  const grid = (step, fn) => { for (let y = 20, j = 0; y < 1020; y += step * .86, j++) for (let x = 0 + (j % 2) * step / 2; x < 1150; x += step) fn(x, y, j); };
  const jit = () => R() - .5;
  if (kind === 'saddle') {
    h = f(path([[150, 20], [455, 20], [480, 300], [425, 262], [405, 200], [330, 168], [262, 205, 1], [226, 140], [190, 196, 1], [140, 190]]));
    s = f(path([[400, 200], [520, 300], [640, 350], [770, 440], [750, 540, 1], [716, 505], [690, 560, 1], [655, 500], [610, 530, 1], [585, 470], [545, 490, 1], [510, 410], [470, 420, 1], [430, 320]].map(D)) + path([[560, 380], [590, 230], [760, 180], [760, 300], [720, 290, 1], [700, 360], [660, 330, 1], [640, 420]].map(D)));
  } else if (kind === 'patch') {
    h = f(path(blob(R, 362 + jit() * 24, 150, 102, .12, 9)) + path(blob(R, 150, 160 + jit() * 20, 62, .16)));
    s = f(path(blob(R, 640 + jit() * 60, 420, 118, .2, 10).map(D)) + path(blob(R, 480 + jit() * 50, 560, 62, .25).map(D)) + path(blob(R, 710, 620 + jit() * 50, 52, .25).map(D)) + path(blob(R, 690 + jit() * 40, 290, 66, .2).map(D)));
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
  const B = BREEDS[o.breed], c = o, W = 4.6 * (o.line || 1), id = 'd' + (drawDog.n = (drawDog.n || 0) + 1), K = o.scale || 1;
  const headOnly = o.view === 'head';
  let defs = '', box = [], clips = 0;
  // body deformation: depth, leg length, then length
  const D = p => { let [x, y, k] = p; if (y > 450) y = 450 + (y - 450) * B.fat; const knee = 450 + 190 * B.fat; if (y > knee) y = knee + (y - knee) * B.leg; x += B.len * ease((x - 440) / 190); return [x, y, k]; };
  // legs only: everything under the knee stretches, but the belly line must not
  const BD = p => { let [x, y, k] = p; if (y > 450) y = 450 + (y - 450) * B.fat; x += B.len * ease((x - 440) / 190); return [x, y, k]; };
  // head deformation: muzzle reach and cheek width
  const H = p => { let [x, y, k] = p; x -= B.snout * ease((330 - x) / 150) * Math.exp(-(((y - 275) / 75) ** 2)); if (y > 210) x = 285 + (x - 285) * (1 + (B.slim - 1) * ease((y - 210) / 100)); return [x, y, k]; };
  const pat = coat(c.pattern, c, c.seed || 1, D, K);
  defs += `<g id="${id}h">${pat.h}</g><g id="${id}s">${pat.s}</g>`;
  const clip = (d, inner) => { const n = id + 'c' + clips++; defs += `<clipPath id="${n}"><path d="${d}"/></clipPath>`; return `<g clip-path="url(#${n})">${inner}</g>`; };
  const fill = (p, col, op) => `<path d="${path(p)}" fill="${col}"${op ? ` opacity="${op}"` : ''}/>`;
  const shade = (p, op = .36) => fill(p, SHADE, op);
  // one painted part: base, pattern, marking, shadow, all clipped to the part
  const part = (p, which, over, bare) => { const d = path(p); return clip(d, `<path d="${d}" fill="${c.base}"/>${bare || c.pattern === 'none' ? '' : `<use href="#${id + which}"/>`}${over}`); };
  const sil = []; // silhouettes, for the sticker edge
  const has = (...m) => m.includes(c.mark), second = c.second;
  const pink = '#d98a86';

  /* body */
  let body = '';
  if (!headOnly) {
    const tuft = (p, step, amp, test) => B.curl ? fur(p, 'curl', step * .8, 9, test) : B.fur ? fur(p, 'tuft', step, amp, test) : p;
    /* tail */
    const tails = {
      plume: [[600, 372], [592, 318], [640, 262], [716, 222], [800, 208], [874, 196, 1], [884, 262], [852, 334], [790, 394], [690, 432]],
      bob: [[668, 400], [690, 352], [736, 334], [772, 356], [766, 402], [722, 446]],
      whip: [[650, 396], [716, 340], [752, 262], [748, 176], [770, 158, 1], [792, 200], [794, 282], [760, 360], [704, 430]],
      curl: [[628, 378], [622, 318], [664, 276], [722, 282], [748, 330], [728, 382], [682, 410]],
      pom: [[660, 392], [712, 340], [742, 286], [776, 300], [756, 362], [706, 430]]
    };
    let tail = tails[B.tail].map(BD); if (B.tail === 'plume' && B.fur) tail = fur(tail, 'tuft', 62, B.fur * .75, v => v[1] < 380, [1, -.4]);
    sil.push(tail);
    body += contour(tail, W) + part(tail, 's', (has('cheek', 'blaze', 'chest') && B.tail !== 'curl' ? (B.tail === 'whip' ? fill([[720, 120], [820, 120], [820, 226], [786, 214, 1], [774, 238], [756, 216, 1], [730, 226]].map(BD), second) : B.tail === 'plume' ? fill([[742, 150], [744, 232], [768, 262, 1], [754, 290], [778, 312, 1], [800, 300], [806, 326, 1], [840, 300], [900, 300], [920, 150]].map(BD), second) : '') : '')
      + shade((B.tail === 'plume' ? [[596, 388], [690, 384], [784, 350], [850, 290], [878, 200], [940, 200], [900, 420], [700, 470]] : B.tail === 'whip' ? [[776, 150], [772, 260], [738, 346], [680, 410], [720, 460], [840, 360], [820, 150]] : [[640, 420], [700, 398], [744, 360], [756, 310], [820, 320], [780, 460]]).map(BD)));
    if (B.tail === 'curl') body += brush([[742, 340], [716, 372], [676, 366], [662, 334], [684, 312], [706, 330]].map(BD), W * 1.3);
    if (B.tail === 'pom') { const p = fur(Array.from({ length: 10 }, (_, i) => [776 + 62 * Math.cos(i * .628), 236 + 58 * Math.sin(i * .628)]).map(BD), 'curl', 46, 13); sil.push(p); body += contour(p, W) + part(p, 's', shade([[720, 282], [780, 276], [826, 220], [880, 200], [880, 320], [740, 330]].map(BD))) + brush([[752, 220], [766, 206], [782, 216], [778, 232]].map(BD), W); }

    /* far legs */
    const toes = (pts) => pts.map(t => brush(t.map(D), W * .95)).join('');
    const ff = [[250, 500], [182, 528], [146, 568], [120, 590], [86, 590], [70, 614], [88, 640], [124, 644], [168, 626], [262, 620], [320, 560]].map(BD);
    const fh = [[520, 640], [452, 672], [404, 700], [376, 730], [388, 762], [424, 770], [458, 752], [492, 722], [580, 690]].map(D);
    for (const [p, sock] of [[fh, [[330, 620], [640, 620], [640, 820], [330, 820]].map(D)], [ff, [[40, 540], [170, 540], [182, 572, 1], [170, 590], [196, 612, 1], [180, 680], [40, 680]].map(BD)]]) {
      sil.push(p); body += contour(p, W) + part(p, 's', (has('cheek', 'blaze', 'chest') ? fill(sock, second) : '') + (p === fh ? `<path d="${path(p)}" fill="${SHADE}" opacity=".42"/>` : shade([[60, 628], [120, 626], [170, 604], [250, 590], [360, 540], [360, 680], [60, 680]].map(BD))));
    }
    body += [[[82, 604], [90, 612], [92, 626]], [[100, 600], [110, 610], [111, 626]]].map(t => brush(t.map(BD), W)).join('');

    /* trunk */
    let trunk = [[430, 232], [490, 300], [562, 346], [642, 374], [702, 428], [738, 500], [742, 580], [716, 650], [650, 668], [572, 664], [500, 696], [404, 704], [326, 678], [270, 618], [200, 578], [154, 524], [150, 450], [172, 380], [290, 300]].map(BD);
    trunk = tuft(trunk, 52, (B.fur || 0) * .55, v => B.curl ? v[1] > 290 : (v[0] < 262 && v[1] > 440 && v[1] < 600) || (B.allFur && v[1] > 320) || (v[1] > 660 && v[0] > 380 && v[0] < 600));
    sil.push(trunk);
    const chest = [[100, 360], [300, 300], [452, 330], [466, 396], [448, 440, 1], [436, 452], [430, 486, 1], [392, 520], [376, 600], [410, 664], [486, 646], [560, 590], [600, 560], [640, 620], [620, 740], [300, 740], [262, 606], [304, 590], [296, 548], [250, 500], [226, 470, 1], [206, 470], [186, 436], [150, 420]].map(BD);
    body += contour(trunk, W) + part(trunk, 's', (has('cheek', 'blaze', 'chest') ? fill(chest, second) : '')
      + shade([[420, 200], [470, 290], [520, 366], [590, 410], [690, 448], [738, 486], [790, 540], [760, 740], [300, 740], [290, 640], [340, 664], [420, 664], [520, 600], [548, 500], [500, 430], [448, 440], [380, 470], [280, 490], [200, 464], [140, 400], [200, 330]].map(BD))
      + (B.curl ? '' : brush([[540, 356], [630, 384], [690, 436], [722, 496]].map(BD), 5, '#ffdfae', .9).replace('/>', ' opacity=".7"/>')));
    if (B.curl) body += [[[600, 420], [616, 404], [634, 414], [630, 432]], [[668, 500], [684, 486], [700, 498], [694, 514]], [[560, 520], [576, 506], [592, 516], [588, 532]], [[440, 640], [456, 626], [472, 638], [466, 652]], [[240, 530], [254, 518], [268, 528], [264, 542]]].map(t => brush(t.map(BD), W)).join('');

    /* near hind leg: open ink line, so the thigh melts into the trunk */
    const nh = [[640, 498], [604, 560], [566, 640], [598, 676], [636, 700], [650, 736], [642, 778], [662, 806], [704, 806], [716, 772], [708, 724], [726, 664], [735, 590], [722, 510]].map(D);
    sil.push(nh);
    const sockH = [[540, 600], [610, 606], [630, 630, 1], [652, 628], [668, 664, 1], [690, 690], [706, 716, 1], [760, 730], [760, 860], [540, 860]].map(D);
    body += part(nh, 's', (has('cheek', 'blaze', 'chest') ? fill(sockH, second) : '') + `<path d="${path(nh)}" fill="${SHADE}" opacity=".36"/>`);
    body += brush(nh.map(v => [v[0], v[1]]), W * 1.75, INK, .28) + toes([[[664, 780], [668, 792], [667, 805]], [[684, 778], [689, 790], [688, 805]]]);

    /* near front leg */
    const nf = [[524, 440], [456, 474], [408, 528], [380, 590], [352, 640], [326, 690], [300, 732], [308, 764], [346, 772], [378, 752], [392, 712], [424, 672], [484, 634], [528, 578], [552, 500]].map(D);
    sil.push(nf);
    const sockF = [[270, 590], [384, 604], [408, 628, 1], [428, 620], [446, 640, 1], [480, 626], [500, 660], [440, 840], [260, 840]].map(D);
    const legShade = shade([[530, 470], [524, 560], [470, 620], [410, 656], [378, 704], [360, 750], [330, 790], [420, 790], [470, 690], [580, 600], [580, 440]].map(D));
    body += part(nf, 's', (has('cheek', 'blaze', 'chest') ? fill(sockF, second) : '') + legShade);
    body += brush(nf, W * 1.75, INK, .28) + toes([[[322, 736], [326, 750], [323, 766]], [[344, 738], [349, 752], [346, 769]]]);
  }

  /* collar and bandana sit between body and head */
  const neck = [[150, 372], [186, 426], [256, 456], [330, 452], [402, 410], [452, 330]].map(H);
  let gear = '';
  if (c.gear === 'collar' || c.gear === 'bandana') {
    const a = sample(neck, false, 8), t = 15, L = a.map((v, i) => { const m = normal(a, i); return [v[0] + m[0] * t, v[1] + m[1] * t]; }), R = a.map((v, i) => { const m = normal(a, i); return [v[0] - m[0] * t, v[1] - m[1] * t]; }).reverse();
    const d = poly(L.concat(R)); sil.push(L.concat(R));
    if (c.gear === 'bandana') {
      const k = [[176, 420], [250, 462], [350, 458], [420, 410], [388, 500], [322, 590, 1], [268, 560], [212, 500]].map(H); sil.push(k);
      const dots = []; for (let y = 440, j = 0; y < 600; y += 30, j++) for (let x = 180 + (j % 2) * 20; x < 440; x += 40) dots.push(`<circle cx="${x}" cy="${y}" r="6.5" fill="#fff6e4"/>`);
      gear += contour(k, W) + clip(path(k), fill(k, c.gearColor) + dots.join('') + shade([[150, 420], [270, 478], [360, 470], [430, 410], [460, 420], [340, 640], [318, 560], [350, 500], [250, 496], [170, 450]].map(H)));
    }
    gear += `<path d="${d}" fill="${c.gearColor}" stroke="${INK}" stroke-width="${W * 1.3}" stroke-linejoin="round"/>` + brush(neck.slice(1, 4).map(v => [v[0], v[1] + 4]), 5, '#ffffff').replace('/>', ' opacity=".45"/>');
    if (c.gear === 'collar') { const q = H([278, 486]); gear += `<circle cx="${r1(q[0])}" cy="${q[1]}" r="17" fill="#f2b632" stroke="${INK}" stroke-width="${W * 1.1}"/><path d="M${r1(q[0] - 8)} ${q[1] - 4}a10 10 0 0 1 9-6" fill="none" stroke="#fff3c9" stroke-width="4" stroke-linecap="round"/>`; sil.push([[q[0] - 18, q[1]], [q[0], q[1] + 18], [q[0] + 18, q[1]], [q[0], q[1] - 18]]); }
  }

  /* head */
  let head = '';
  let skull = [[226, 124], [278, 114], [334, 122], [396, 150], [428, 200], [450, 262], [440, 336], [394, 396], [318, 436], [240, 432], [178, 390], [140, 326], [126, 262], [140, 198], [176, 148]].map(H);
  if (B.fur) skull = fur(skull, 'tuft', B.allFur ? 54 : 50, B.fur * .62, v => B.allFur ? v[1] > 190 && (v[0] > 380 || v[1] > 330 || v[0] < 130) : v[0] > 392 && v[1] > 200 && v[1] < 400);
  if (B.curl) skull = fur(skull.map(v => v[1] < 190 ? [v[0], v[1] - 26] : v), 'curl', 46, 13, v => v[1] < 200);
  else if (!B.fur && !B.flat && B.ear === 'prick') skull = fur(skull, 'tuft', 40, 11, v => v[0] > 424 && v[1] > 220 && v[1] < 315);
  const ek = B.earK || 1, E = (ax, ay) => p => [ax + (p[0] - ax) * ek, ay + (p[1] - ay) * ek, p[2]];
  const ears = {
    prick: { back: [[[148, 200], [146, 130], [160, 64, 1], [200, 92], [240, 134], [200, 190]].map(E(190, 160)), [[296, 140], [312, 84], [338, 44, 1], [384, 92], [414, 140], [432, 206], [360, 200]].map(E(366, 165))], inner: [[[160, 176], [157, 130], [166, 90, 1], [192, 116], [210, 140]].map(E(190, 160)), [[316, 130], [326, 96], [342, 74, 1], [374, 112], [386, 152], [350, 152]].map(E(366, 165))], dark: [[[166, 168], [164, 136], [171, 112, 1], [188, 134], [194, 146]].map(E(190, 160)), [[332, 130], [336, 110], [346, 94, 1], [364, 124], [368, 148], [350, 146]].map(E(366, 165))] },
    bat: { back: [[[146, 200], [130, 120], [136, 50], [164, 26], [196, 54], [222, 130], [200, 190]], [[310, 140], [322, 62], [356, 20], [394, 34], [414, 90], [428, 200], [360, 200]]], inner: [[[156, 170], [146, 118], [152, 66], [166, 48], [182, 72], [200, 138]], [[330, 132], [340, 74], [362, 42], [384, 58], [396, 104], [398, 160], [356, 152]]], dark: [[[162, 160], [156, 120], [162, 82], [174, 88], [184, 138]], [[346, 130], [352, 86], [366, 66], [378, 84], [382, 140], [360, 146]]] },
    drop: { front: [[[204, 130], [150, 110], [92, 132], [46, 188], [40, 238], [72, 252], [106, 222], [136, 174]], [[346, 128], [410, 112], [480, 146], [532, 214], [540, 276], [504, 298], [452, 266], [404, 218]]] },
    fold: { front: [[[222, 124], [168, 122], [132, 156], [118, 214, 1], [150, 206], [184, 180]], [[336, 120], [396, 114], [438, 156], [452, 226, 1], [410, 212], [370, 178]]] },
    curl: { front: [fur([[184, 142], [134, 124], [80, 158], [44, 228], [54, 282], [90, 280], [112, 222], [132, 178]], 'curl', 44, 12), fur([[372, 140], [436, 140], [496, 196], [520, 276], [492, 332], [440, 316], [406, 236]], 'curl', 46, 13)] }
  }[B.ear];
  const back = ears.back || [], front = ears.front || [];
  sil.push(...[skull, ...back, ...front].map(p => Object.assign(p, { head: true })));
  head += back.concat([skull]).map(p => contour(p, W)).join('');
  back.forEach((p, i) => { head += part(p, 'h', i ? shade([[338, 30], [392, 90], [400, 220], [470, 220], [440, 20]].map(E(366, 165)), .3) : '') + fill(ears.inner[i], has('mask') ? '#8c5f55' : '#f6e6cf') + fill(ears.dark[i], B.ear === 'bat' ? '#c98684' : '#8a5a4c'); });
  const face = {
    cheek: [[60, 236], [140, 244], [176, 226], [222, 208], [270, 226], [322, 214], [376, 206], [410, 220, 1], [418, 234], [444, 238, 1], [440, 262], [520, 280], [480, 480], [100, 480], [40, 340]],
    blaze: [[214, 90], [254, 90], [246, 150], [242, 196], [276, 226], [330, 242], [372, 280], [384, 340], [420, 480], [100, 480], [40, 340], [60, 246], [150, 240], [196, 210], [214, 150]],
    mask: [[60, 232], [150, 236], [196, 214], [246, 216], [292, 236], [336, 262], [350, 320], [320, 390], [270, 424], [200, 420], [120, 350]]
  }[c.mark];
  const nose = H([B.flat ? 208 : 192, B.flat ? 250 : 246]);
  let over = face ? fill(face.map(H), second) : '';
  if (c.mark === 'cheek') over += fill([[196, 164], [205, 184], [198, 206], [188, 190]], second) + fill([[258, 162], [269, 182], [262, 204], [250, 188]], second);
  if (c.mark === 'chest') over += fill([[60, 300], [150, 290], [200, 276], [270, 290], [330, 330], [350, 400], [320, 480], [100, 480], [60, 380]].map(H), second);
  over += shade([[470, 220], [438, 250], [428, 310], [386, 362], [318, 394], [250, 404], [192, 380], [144, 336], [110, 340], [170, 480], [480, 480], [520, 300]].map(H), .33);
  over += shade([[372, 110], [404, 170], [414, 232], [440, 262], [500, 260], [470, 110]], .33);
  head += part(skull, 'h', over);
  if (B.curl) head += [[[240, 120], [256, 106], [274, 118], [268, 134]], [[318, 128], [334, 116], [350, 128], [344, 144]], [[184, 156], [198, 144], [212, 156], [208, 168]]].map(t => brush(t, W)).join('');

  /* mouth */
  const mouth = [[172, 298, 1], [206, 284], [250, 290], [296, 272], [338, 250, 1], [334, 306], [308, 362], [272, 402], [236, 410], [210, 382], [196, 336]].map(H);
  head += contour(mouth, W * .55) + clip(path(mouth), fill(mouth, '#8e2a44') + fill([[160, 280], [340, 230], [340, 262], [300, 306], [258, 318], [232, 348], [214, 330], [180, 320]].map(H), '#4b1c3a')
    + fill([[198, 380], [226, 350], [256, 340], [300, 326], [318, 350], [280, 430], [220, 440]].map(H), '#ef7d78') + fill([[196, 396], [226, 388], [262, 376], [306, 340], [330, 380], [270, 450], [200, 440]].map(H), '#d65a63')
    + brush([[238, 356], [244, 374], [240, 394]].map(H), W * .9, '#b43f52')
    + `<path d="${path([[300, 258, 1], [326, 246, 1], [320, 284, 1]].map(H))}" fill="#fffaf0"/><path d="${path([[184, 290, 1], [204, 282, 1], [200, 308, 1]].map(H))}" fill="#fffaf0"/>`);
  head += brush([[140, 276], [152, 296], [176, 300], [nose[0] + 6, 276]].map((v, i) => i === 3 ? v : H(v)), W * 1.4) + brush([[nose[0] + 6, 274], ...[[222, 290], [256, 290], [300, 272], [340, 246], [346, 234]].map(H)], W * 1.5);
  head += [[238, 250], [252, 262], [256, 246]].map(H).map(v => `<circle cx="${r1(v[0])}" cy="${r1(v[1])}" r="2.6" fill="${INK}"/>`).join('');
  if (B.flat) head += [[[172, 226], [206, 212], [246, 224]], [[184, 208], [210, 198], [238, 206]], [[270, 232], [290, 250], [298, 272]]].map(t => brush(t, W * 1.1)).join('');
  /* nose */
  const nk = B.flat ? .86 : 1, N = p => [nose[0] + p[0] * nk, nose[1] + p[1] * nk];
  head += fill([[-26, -4], [-14, -20], [8, -22], [26, -10], [22, 10], [4, 22], [-16, 16]].map(N), '#1d1218') + fill([[-14, -12], [0, -16], [10, -13], [-2, -8]].map(N), '#a99aa8');

  /* eyes */
  const ex = -B.snout * .25, eye = (x, y, w) => { const p = [[x - w, y + 2], [x - w * .6, y - w * .95], [x + w * .3, y - w * 1.1], [x + w, y - w * .1], [x + w * .5, y + w * .95], [x - w * .5, y + w * .95]]; return fill(p, '#24131b') + `<circle cx="${x - w * .25}" cy="${y - w * .4}" r="${w * .34}" fill="#fff"/><circle cx="${x + w * .35}" cy="${y + w * .45}" r="${w * .17}" fill="#fff" opacity=".8"/>`; };
  const lineOn = lum(c.base) < .07 && c.mark !== 'cheek' ? '#fff1dc' : INK;
  const shutL = brush([[150, 228], [166, 212], [190, 216]].map(v => [v[0] + ex, v[1]]), W * 2, lineOn), shutR = brush([[262, 220], [284, 200], [318, 204]], W * 2, lineOn);
  const dy = B.flat ? 4 : 0;
  if (c.eyes === 'open' || c.eyes === 'wink') head += (lineOn !== INK ? `<circle cx="292" cy="${210 + dy}" r="23" fill="${lineOn}"/>` : '') + (c.eyes === 'open' ? (lineOn !== INK ? `<circle cx="${168 + ex}" cy="${216 + dy}" r="18" fill="${lineOn}"/>` : '') + eye(168 + ex, 216 + dy, 14) : shutL) + eye(292, 210 + dy, 18);
  else if (c.eyes === 'shades') {
    const l = [[132, 200], [200, 192], [204, 226], [180, 244], [146, 240]].map(v => [v[0] + ex, v[1]]), r = [[236, 190], [340, 178], [342, 222], [306, 246], [254, 238]];
    head += `<path d="M${200 + ex} 200Q218 190 238 198" fill="none" stroke="${INK}" stroke-width="9"/><path d="M338 192L424 178" stroke="${INK}" stroke-width="10"/>` + [l, r].map(p => fill(p, c.gearColor) .replace('/>', ` stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`) + clip(path(p), `<path d="${path(p)}" fill="#1d1220" opacity=".72"/><path d="M${p[0][0] + 14} 260l46-90h16l-46 90z" fill="#fff" opacity=".45"/>`)).join('');
  } else head += shutL + shutR;

  front.forEach((p, i) => { head += contour(p, W) + part(p, 'h', (has('mask') ? fill(p, second) : '') + (i ? shade([[420, 236], [470, 250], [520, 250], [560, 200], [570, 340], [440, 330]], .36) : shade([[40, 236], [90, 234], [150, 190], [170, 230], [90, 290], [40, 280]], .36)) + (B.ear === 'drop' ? `<path d="${path(p)}" fill="${c.third}" opacity=".22"/>` : ''), c.pattern === 'saddle'); });

  /* place the head, then fit everything to the artboard */
  const hk = headOnly ? 1 : B.head, hx = v => [330 + (v[0] - 330) * hk, 400 + (v[1] - 400) * hk];
  const headT = `translate(${r1(330 * (1 - hk))} ${r1(400 * (1 - hk))}) scale(${hk})`;
  sil.forEach(p => sample(p, true, 20).forEach(v => box.push(p.head ? hx(v) : v)));
  const X = box.map(v => v[0]), Y = box.map(v => v[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  const a = o.area || [70, 110, 860, 780], k = Math.min(a[2] / (x1 - x0), a[3] / (y1 - y0)), tx = a[0] + a[2] / 2 - (x0 + x1) / 2 * k, ty = a[1] + a[3] / 2 - (y0 + y1) / 2 * k;
  const edge = o.sticker ? sil.map(p => `<path d="${path(p)}"${p.head ? ` transform="${headT}"` : ''} fill="#fff" stroke="#fff" stroke-width="40" stroke-linejoin="round"/>`).join('') : '';
  const T = `translate(${r1(tx)} ${r1(ty)}) scale(${k.toFixed(4)})`, flip = o.flip ? 'translate(1000 0) scale(-1 1)' : '';
  return {
    svg: `<defs>${defs}</defs><g${flip ? ` transform="${flip}"` : ''}><g transform="${T}">${edge}${body}${gear}<g transform="${headT}">${head}</g></g></g>`,
    foot: y1 * k + ty, left: x0 * k + tx, right: x1 * k + tx
  };
}
function lum(h) { const v = [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2); return v[0] * .2126 + v[1] * .7152 + v[2] * .0722; }
