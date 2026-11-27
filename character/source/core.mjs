// core.mjs — هستهٔ ریاضی/مسیر HANASO Character Kit
// پیاده‌سازی اختصاصی مأموریت (الگوی معماری Parts-Kit، الهام‌گرفته از مطالعهٔ MengTo flat-kit با مجوز MIT — الگوریتم‌ها استانداردند)
// بدون هیچ وابستگی؛ Node >= 18

// ---------- اعداد و بردارها ----------
export const f = v => {
  const s = (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, '');
  return s === '-0' ? '0' : s;
};
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const mul = (a, s) => [a[0] * s, a[1] * s];
export const norm = a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
export const perp = a => [-a[1], a[0]];
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const ang = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
export const fwd = (p, a, d) => [p[0] + Math.cos((a * Math.PI) / 180) * d, p[1] + Math.sin((a * Math.PI) / 180) * d];
export const rotPt = (p, c, a) => {
  const r = (a * Math.PI) / 180, x = p[0], y = p[1];
  return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)];
};
export const frame = (o, a) => p => rotPt(p, o, a); // فریم محلی با زاویه

// ---------- مسیرهای روان ----------
// Catmull-Rom → Cubic Bézier
export function catmull(pts, closed = false, k = 6) {
  const n = pts.length, out = [];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = (closed || i > 0) ? pts[(i - 1 + n) % n] : pts[i];
    const p1 = pts[i], p2 = pts[(i + 1) % n];
    const p3 = (closed || i + 2 < n) ? pts[(i + 2) % n] : p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / k, p1[1] + (p2[1] - p0[1]) / k];
    const c2 = [p2[0] - (p3[0] - p1[0]) / k, p2[1] - (p3[1] - p1[1]) / k];
    out.push(`C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`);
  }
  return out.join(' ');
}
export const smooth = pts => `M${f(pts[0][0])} ${f(pts[0][1])} ${catmull(pts, true)} Z`;
export const open = pts => `M${f(pts[0][0])} ${f(pts[0][1])} ${catmull(pts)}`;
export const poly = (pts, close = true) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + (close ? ' Z' : '');

// لولهٔ باریک‌شونده برای اندام‌ها [[x,y,w],…] — کلاهک گرد
// اگر آرگومان دوم عدد باشد، همان عرض برای همهٔ نقاط اعمال می‌شود: tube(pts, 21)
export function tube(pts, opts = {}) {
  if (typeof opts === 'number') { const w = opts; opts = {}; pts = pts.map(p => [p[0], p[1], p[2] ?? w]); }
  const { cap0 = true, cap1 = true } = opts;
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i].slice(0, 2), w = pts[i][2] / 2;
    let d;
    if (i === 0) d = norm(sub(pts[1], p));
    else if (i === n - 1) d = norm(sub(p, pts[i - 1]));
    else d = norm(add(norm(sub(p, pts[i - 1])), norm(sub(pts[i + 1], p))));
    const nr = perp(d);
    L.push(add(p, mul(nr, w))); R.push(sub(p, mul(nr, w)));
  }
  let s = `M${f(L[0][0])} ${f(L[0][1])} ` + catmull(L);
  const w1 = pts[n - 1][2] / 2, w0 = pts[0][2] / 2;
  s += cap1 ? ` A${f(w1)} ${f(w1)} 0 0 0 ${f(R[n - 1][0])} ${f(R[n - 1][1])}` : ` L${f(R[n - 1][0])} ${f(R[n - 1][1])}`;
  s += ' ' + catmull(R.slice().reverse());
  if (cap0) s += ` A${f(w0)} ${f(w0)} 0 0 0 ${f(L[0][0])} ${f(L[0][1])}`;
  return s + ' Z';
}

// Sliver باریک‌شونده — چین/سایه با دو سر نوک‌تیز
export function sliver(pts, w) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    let d;
    if (i === 0) d = norm(sub(pts[1], p));
    else if (i === n - 1) d = norm(sub(p, pts[i - 1]));
    else d = norm(add(norm(sub(p, pts[i - 1])), norm(sub(pts[i + 1], p))));
    const nr = perp(d);
    const t = Math.sin((Math.PI * (i + 0.5)) / n);
    const ww = (w / 2) * t;
    L.push(add(p, mul(nr, ww))); R.push(sub(p, mul(nr, ww)));
  }
  return `M${f(L[0][0])} ${f(L[0][1])} ${catmull(L)} L${f(R[n - 1][0])} ${f(R[n - 1][1])} ${catmull(R.slice().reverse())} Z`;
}

// ---------- عناصر ----------
export function P(d, fill = 'none', extra = '') {
  return `<path d="${d}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
}
export function S(d, stroke, sw, extra = '') {
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${extra ? ' ' + extra : ''}/>`;
}
export function G(id, transform, children, extra = '') {
  return `<g${id ? ` id="${id}"` : ''}${transform ? ` transform="${transform}"` : ''}${extra ? ' ' + extra : ''}>${children}</g>`;
}
export const pivot = (id, ox, oy) => `#${id}{transform-box:fill-box;transform-origin:${ox} ${oy};}`;

// ---------- فایل ----------
export function svgDoc(viewBox, body, { title = '', desc = '', defs = '', style = '', width = null, height = null } = {}) {
  const dim = width && height ? ` width="${width}" height="${height}"` : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"${dim} viewBox="${viewBox}" role="img" aria-labelledby="t d">
<title id="t">${title}</title>
<desc id="d">${desc}</desc>
${defs ? `<defs>${defs}</defs>` : ''}${style ? `<style>${style}</style>` : ''}${body}
</svg>`;
}

// ---------- چشم چندلایه (قلب هویت چهره) ----------
// cx,cy: مرکز؛ rx,ry: اندازه؛ tilt: زاویهٔ چشم (درجه)؛ look: [dx,dy] انحراف نگاه
// برمی‌گرداند: { group, lashPath, lidPath } برای Rig
export function eye({ cx, cy, rx, ry, tilt = 0, look = [0, 0], C, id }) {
  const parts = [];
  // سفیدی چشم — بادامی با گوشهٔ داخلی باریک‌تر
  const white = smooth([
    [cx - rx, cy + 1.5],
    [cx - rx * 0.55, cy - ry],
    [cx + rx * 0.6, cy - ry],
    [cx + rx, cy + 0.5],
    [cx + rx * 0.55, cy + ry * 0.82],
    [cx - rx * 0.6, cy + ry * 0.78],
  ]);
  // خط مژهٔ بالایی (سنگین) — شکل پرشده
  const lash = smooth([
    [cx - rx * 1.02, cy + 0.6],
    [cx - rx * 0.55, cy - ry * 1.28],
    [cx + rx * 0.62, cy - ry * 1.22],
    [cx + rx * 1.05, cy - 0.6],
    [cx + rx * 0.6, cy - ry * 0.72],
    [cx - rx * 0.55, cy - ry * 0.8],
  ]);
  const irisR = Math.min(rx, ry) * 0.78;
  const ix = cx + look[0], iy = cy + look[1] + ry * 0.08;
  parts.push(P(white, '#FFFFFF'));
  parts.push(G(`${id}-iris`,
    `translate(${f(ix - cx)} ${f(iy - cy)})`,
    P(smoothCircle(ix, iy, irisR), C.iris) +
    P(smoothCircle(ix, iy, irisR, true, 0, -irisR * 0.28), C.irisShade) + // سایهٔ بالای عنبیه
    P(smoothCircle(ix, iy, irisR * 0.52), C.pupil) +
    P(smoothCircle(ix - irisR * 0.34, iy - irisR * 0.36, irisR * 0.3), '#FFFFFF', 'opacity="0.95"') +
    P(smoothCircle(ix + irisR * 0.3, iy + irisR * 0.34, irisR * 0.14), '#FFFFFF', 'opacity="0.8"') +
    P(smoothCircle(ix, iy + irisR * 0.62, irisR * 0.16), C.irisGlow, 'opacity="0.75"')
  ));
  // خط پلک پایین ظریف
  parts.push(S(open([[cx - rx * 0.5, cy + ry * 0.86], [cx, cy + ry * 1.02], [cx + rx * 0.52, cy + ry * 0.84]]), C.lidLine, rx * 0.055));
  // مژه
  parts.push(P(lash, C.lash));
  // مژهٔ خارجی (تک‌تار)
  parts.push(S(open([[cx + rx * 0.92, cy - ry * 0.5], [cx + rx * 1.22, cy - ry * 0.86]]), C.lash, rx * 0.07));
  return G(id, tilt ? `rotate(${f(tilt)} ${f(cx)} ${f(cy)})` : '', parts.join(''));
}

// دایرهٔ روان (۱۲ نقطه) — برای عنبیه/پرچم/گل
export function smoothCircle(cx, cy, r, squash = false, dx = 0, dy = 0) {
  const pts = [];
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * r + dx, cy + Math.sin(a) * r * (squash ? 0.9 : 1) + dy]);
  }
  return smooth(pts);
}

// ---------- گلبرگ شکوفه (برند HANASO) ----------
export function sakuraPetal(cx, cy, r, rot, fill, stroke = null) {
  const pts = [[0, -1], [0.55, -0.45], [0.62, 0.28], [0, 0.72], [-0.62, 0.28], [-0.55, -0.45]]
    .map(([x, y]) => [x * r * 0.82, y * r]);
  const notch = pts.map((p, i) => (i === 0 ? [p[0] + (r * 0.18), p[1] + (r * 0.3)] : p)); // فرورفتگی نوک گلبرگ
  const d = smooth(notch);
  return G('', `translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})`,
    P(d, fill, stroke ? `stroke="${stroke}" stroke-width="${f(r * 0.09)}" stroke-linejoin="round"` : ''));
}
