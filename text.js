/* Lettering: text groups with brush textures, backings and curves, drawn as SVG around their own centre. */
const FX = { none: 'เรียบ', brush: 'พู่กันแห้ง', grunge: 'หมึกเก่า', pop: 'เงาหนา', double: 'ขอบสองชั้น', fade: 'ไล่สี', hollow: 'ตัวโปร่ง' };
const PLATES = { none: 'ไม่มี', brush: 'ปาดพู่กัน', bubble: 'กล่องคำพูด', tag: 'ป้าย' };
// t text, tx ty centre, ts size, ink main colour, ink2 shadow or second colour, under = behind the dogs
const TEXT = { t: '', tx: 500, ty: 908, ts: 120, rot: 0, arc: 0, gap: 1.2, align: 'middle', font: 'mitr', ink: '#2a1821', ink2: '#c8402f', edge: true, edgeColor: '#fffaf0', fx: 'none', plate: 'none', plateColor: '#f2b632', under: false };
const LOOKS = {
  ink: { name: 'หมึกพู่กัน', font: 'knewave', fx: 'brush', ink: '#2a1821', edge: false, rot: -5 },
  swipe: { name: 'ปาดสี', font: 'marker', ink: '#fffaf0', edge: false, plate: 'brush', plateColor: '#c8402f', rot: -4 },
  flow: { name: 'พู่กันหวัด', font: 'charmonman', ink: '#c8402f', edgeColor: '#fffaf0', rot: -3 },
  drip: { name: 'สีเลอะ', font: 'wet', fx: 'grunge', ink: '#2f6f8f', edge: false },
  retro: { name: 'เรโทร', font: 'knewave', fx: 'pop', ink: '#f2b632', ink2: '#c8402f', edgeColor: '#2a1821', arc: 35 },
  talk: { name: 'คำพูด', font: 'playpen', ink: '#2a1821', edge: false, plate: 'bubble', plateColor: '#fffaf0' },
  thai: { name: 'ไทยวินเทจ', font: 'srisakdi', fx: 'double', ink: '#c8402f', ink2: '#2a1821', edgeColor: '#f6e3b4' },
  sunset: { name: 'อาทิตย์ตก', font: 'pattaya', fx: 'fade', ink: '#f2b632', ink2: '#c8402f', edgeColor: '#2a1821' },
  street: { name: 'สตรีท', font: 'kanit9', fx: 'grunge', ink: '#2a1821', edge: false, rot: -3 },
  ghost: { name: 'ตัวโปร่ง', font: 'kanit9', fx: 'hollow', ink: '#2a1821', edge: false },
  sign: { name: 'ป้ายร้าน', font: 'chonburi', ink: '#fffaf0', edge: false, plate: 'tag', plateColor: '#2f6f8f' },
  plain: { name: 'เรียบ', font: 'mitr', ink: '#2a1821', edgeColor: '#fffaf0' }
};
const inked = T => !!T.t.trim();
const textSpot = (T, k = 1) => `translate(${r1(T.tx)} ${r1(T.ty)}) rotate(${T.rot})${k === 1 ? '' : ` scale(${k.toFixed(4)})`}`;
const pen = document.createElement('canvas').getContext('2d');
const safe = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fontCss = list => [...new Set(list.filter(inked).flatMap(T => FONTS[T.font].faces))].map(k => FACES[k]).join('');

function lettering(T, id) { // returns the drawing and the box it fills
  const F = FONTS[T.font], lines = T.t.replace(/\s+$/, '').split('\n'); pen.font = `${F.weight} 100px ${F.family}`;
  const wide = lines.map(l => pen.measureText(l).width / 100), most = Math.max(.5, ...wide), pad = T.plate === 'none' ? 960 : 820, size = Math.min(T.ts, pad / most), W = most * size, lh = size * T.gap, n = lines.length, H = lh * n;
  const R0 = rng(7 + n + Math.round(most * 10)), curve = Math.abs(T.arc) >= 3;
  let defs = '', runs, w = W, h = H;
  if (curve) { // each line sits on its own circle
    const up = T.arc > 0, th = Math.abs(T.arc) / 100 * Math.PI * 1.1, R = Math.max(W / th, H * (up ? 1.1 : .2)), a = Math.min(W / R, 6) / 2, sag = R * (1 - Math.cos(Math.min(a, Math.PI)));
    w = Math.max(...lines.map((_, j) => { const q = up ? R + (n / 2 - j) * lh : R + (j - n / 2 + 1) * lh; return 2 * q * Math.sin(Math.min(wide[j] * size / 2 / q, Math.PI / 2)); })) + size * .3; h = H + sag;
    runs = lines.map((l, j) => { const base = (j - (n - 1) / 2) * lh + size * .32, rad = Math.max(size * .4, up ? R - base : R + base), cy = up ? R - sag / 2 : sag / 2 - R, f = Math.min(3.1, wide[j] * size / rad / 2 + .25), x = rad * Math.sin(f), y = up ? cy - rad * Math.cos(f) : cy + rad * Math.cos(f);
      defs += `<path id="${id}p${j}" d="M${r1(-x)} ${r1(y)}A${r1(rad)} ${r1(rad)} 0 ${f > Math.PI / 2 ? 1 : 0} ${up ? 1 : 0} ${r1(x)} ${r1(y)}"/>`; return [`<textPath href="#${id}p${j}" startOffset="50%">${safe(l)}</textPath>`, '']; });
  } else runs = lines.map((l, j) => [safe(l), ` x="${r1(T.align === 'start' ? -W / 2 : T.align === 'end' ? W / 2 : 0)}" y="${r1((j - (n - 1) / 2) * lh + size * .32)}"`]);
  const base = `text-anchor="${curve ? 'middle' : T.align}" font-family="${F.family}" font-weight="${F.weight}" font-size="${r1(size)}" stroke-linejoin="round"`;
  const pass = (attr, move = '') => `<g ${base} ${attr}${move}>${runs.map(([s, at]) => `<text${at}>${s}</text>`).join('')}</g>`;
  const rim = (col, k) => `fill="${col}" stroke="${col}" stroke-width="${r1(size * k)}"`;
  let out = '', x0 = -w / 2, y0 = -h / 2;
  if (T.plate !== 'none') {
    const px = size * .42, py = size * .2, X = w / 2 + px, Y = h / 2 + py, c = T.plateColor;
    if (T.plate === 'brush') { // overlapping bristle strokes with ragged ends
      const m = Math.max(7, Math.round(Y * 2 / size * 6)), s = Y * 2 / m;
      let d = `M${r1(-X * .96)} ${r1(-Y * .8)}L${r1(X * .93)} ${r1(-Y * .9)}L${r1(X * .97)} ${r1(Y * .8)}L${r1(-X * .92)} ${r1(Y * .88)}Z`;
      for (let i = 0; i < m; i++) { const y = -Y + i * s, l = -X - (R0() ** 3 * .5 + (i % 3) * .03) * size, r = X + (R0() ** 2 * .7 + (i % 2) * .05) * size, t = s * (.5 + R0() * .7); d += `M${r1(l)} ${r1(y + t * .5)}Q${r1(l * .8)} ${r1(y - t * .2)} 0 ${r1(y - s * .15)}T${r1(r)} ${r1(y + t * .2)}Q${r1(r * .8)} ${r1(y + t)} 0 ${r1(y + t + s * .25)}T${r1(l)} ${r1(y + t * .5)}Z`; }
      let gaps = ''; for (let i = 0; i < 16; i++) { const side = R0() < .75 ? 1 : -1, x = side * X * (.55 + R0() * .5), y = -Y + R0() * Y * 2, l = size * (.25 + R0() * .6), t = size * (.008 + R0() * .018); gaps += `M${r1(x - l)} ${r1(y)}Q${r1(x)} ${r1(y - t)} ${r1(x + l)} ${r1(y)}Q${r1(x)} ${r1(y + t)} ${r1(x - l)} ${r1(y)}Z`; }
      defs += `<mask id="${id}b" maskUnits="userSpaceOnUse" x="${r1(-X * 1.7)}" y="${r1(-Y * 1.7)}" width="${r1(X * 3.4)}" height="${r1(Y * 3.4)}"><path d="M${r1(-X * 1.7)} ${r1(-Y * 1.7)}h${r1(X * 3.4)}v${r1(Y * 3.4)}h${r1(-X * 3.4)}z" fill="#fff"/><path d="${gaps}" fill="#000"/></mask>`;
      out += `<path d="${d}" fill="${c}" mask="url(#${id}b)"/>`;
    } else if (T.plate === 'bubble') { const r = Math.min(Y * .8, size * .6), t = size * .55; out += `<path d="M${r1(-X + r)} ${r1(-Y)}H${r1(X - r)}Q${r1(X)} ${r1(-Y)} ${r1(X)} ${r1(-Y + r)}V${r1(Y - r)}Q${r1(X)} ${r1(Y)} ${r1(X - r)} ${r1(Y)}H${r1(-X * .3)}L${r1(-X * .5)} ${r1(Y + t)}L${r1(-X * .55)} ${r1(Y)}H${r1(-X + r)}Q${r1(-X)} ${r1(Y)} ${r1(-X)} ${r1(Y - r)}V${r1(-Y + r)}Q${r1(-X)} ${r1(-Y)} ${r1(-X + r)} ${r1(-Y)}Z" fill="${c}" stroke="${INK}" stroke-width="${r1(Math.max(5, size * .06))}" stroke-linejoin="round"/>`; }
    else { const r = size * .14, e = size * .07; out += `<rect x="${r1(-X)}" y="${r1(-Y)}" width="${r1(X * 2)}" height="${r1(Y * 2)}" rx="${r1(r)}" fill="${c}" stroke="${INK}" stroke-width="${r1(size * .05)}"/><rect x="${r1(-X + e)}" y="${r1(-Y + e)}" width="${r1((X - e) * 2)}" height="${r1((Y - e) * 2)}" rx="${r1(r * .6)}" fill="none" stroke="${T.ink}" stroke-width="${r1(size * .022)}"/>`; }
    x0 = -X; y0 = -Y;
  }
  const rw = T.edge ? .16 : .02;
  if (T.fx === 'pop') for (let i = 9; i > 0; i--) out += pass(rim(T.ink2, rw), ` transform="translate(${r1(size * .014 * i)} ${r1(size * .014 * i)})"`);
  if (T.fx === 'double') out += pass(rim(T.ink2, T.edge ? .32 : .16));
  if (T.edge && T.fx !== 'hollow') out += pass(rim(T.edgeColor, .16));
  if (T.fx === 'hollow') out += (T.edge ? pass(`fill="none" stroke="${T.edgeColor}" stroke-width="${r1(size * .13)}"`) : '') + pass(`fill="none" stroke="${T.ink}" stroke-width="${r1(size * .045)}"`);
  else if (T.fx === 'fade') { defs += `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(-h / 2 + size * .15)}" x2="0" y2="${r1(h / 2 - size * .1)}"><stop stop-color="${T.ink}"/><stop offset="1" stop-color="${T.ink2}"/></linearGradient>`; out += pass(`fill="url(#${id}g)"`); }
  else if (T.fx === 'brush' || T.fx === 'grunge') {
    const mx = w / 2 + size * .6, my = h / 2 + size * .6, cells = Math.min(14, w * h / size / size); let d = '', drops = '';
    if (T.fx === 'brush') {
      for (let i = 0; i < cells * 24; i++) { const x = (R0() - .5) * w, y = (R0() - .5) * h, l = size * (.1 + R0() * R0() * .75), t = size * (.005 + R0() * .016), v = l * (.1 + R0() * .05); d += `M${r1(x - l)} ${r1(y + v)}Q${r1(x)} ${r1(y - t)} ${r1(x + l)} ${r1(y - v)}Q${r1(x)} ${r1(y + t)} ${r1(x - l)} ${r1(y + v)}Z`; }
      for (let i = 0; i < 9; i++) { const q = R0() < .5 ? -1 : 1, x = q * (w / 2 + size * (.02 + R0() * .22)), y = (R0() - .4) * h * .8, r = size * (.008 + R0() * R0() * .035); drops += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r * 1.5)}" ry="${r1(r)}" fill="${T.ink}"/>`; }
    } else for (let i = 0; i < cells * 50; i++) { const r = size * (.004 + R0() ** 4 * .04); d += path(blob(R0, (R0() - .5) * w, (R0() - .5) * h, r, .55, 5)); }
    defs += `<mask id="${id}m" maskUnits="userSpaceOnUse" x="${r1(-mx)}" y="${r1(-my)}" width="${r1(mx * 2)}" height="${r1(my * 2)}"><path d="M${r1(-mx)} ${r1(-my)}h${r1(mx * 2)}v${r1(my * 2)}h${r1(-mx * 2)}z" fill="#fff"/><path d="${d}" fill="#000"/></mask>`;
    out += `<g mask="url(#${id}m)">${pass(`fill="${T.ink}"`)}</g>${drops}`;
  } else out += pass(`fill="${T.ink}"`);
  return { svg: (defs ? `<defs>${defs}</defs>` : '') + out, x: x0, y: y0, w: -x0 * 2, h: -y0 * 2 };
}
