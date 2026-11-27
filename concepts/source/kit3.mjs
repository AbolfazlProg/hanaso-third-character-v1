// kit3.mjs — کیت کانسپت «سورا» (شخصیت سوم HANASO) — سه کانسپت A/B/C
// سطح کانسپت: ساده‌شده اما با قواعد غیرقابل مذاکرهٔ خانواده (جوهر گرم، سه‌وزن خط،
// چشم هم‌ساختار، سایهٔ دو سطحی، پوست هم‌خانواده). چهره/چشم مشترک؛ مو/لباس/نشانه متغیر.
import { f, smooth, open as opath, catmull, sliver, P, S, G, smoothCircle } from './core.mjs';

// ═══════════ پالت سورا (مشترک هر سه کانسپت) ═══════════
export const C = {
  // پوست — هم‌خانوادهٔ هانا (#F7D6BC)، جوان‌ترین عضو
  skin: '#F5D3B4', skinSh: '#E2B391', skinDeep: '#C99270', skinLine: '#AD7B5C',
  // مو — مشکی-بادمجانی براق (متمایز از شکلاتی هانا / زغالی گرم یامادا)
  hair: '#342A31', hairSh: '#281F26', hairDeep: '#1E171D', hairHi: '#4E3F49', hairGlow: '#6A5563',
  // جوهر — همان خانواده (قهوه‌ای گرم، نه مشکی)
  ink: '#2E2620', lash: '#3A2A1E', inkHair: '#2C2624', inkCloth: '#3E342C',
  brow: '#574350',
  // چشم — خزه‌ای-زیتونی (اکوی speaker-3 #5a6b3a)
  iris: '#6C7C4C', irisDeep: '#4A5734', irisGlow: '#A3B478', pupil: '#1E2415',
  // لباس
  tee: '#FCF8EF', teeSh: '#EDE5D3', stripe: '#33415F',
  salopette: '#5E6B3D', salopetteSh: '#4B5830', salopetteDeep: '#394525',
  hoodie: '#5E6B3D', hoodieSh: '#4B5830', hoodieDeep: '#394525',
  jacket: '#5E6B3D', jacketSh: '#4B5830', jacketDeep: '#394525',
  beret: '#8B9670', beretSh: '#73805C',
  cream: '#FCF8EF', creamSh: '#EDE5D3',
  // نشانهٔ سرخ — سومین اکوی سرخ گروه (پاپیون هانا / نوار یامادا / درنای سورا)
  red: '#BE4A33', redDeep: '#9A3220',
  // دهان — خانوادهٔ گرم زنانهٔ هانا
  mouthIn: '#A34A3C', mouthLine: '#A85847', teeth: '#FFFFFF', tongue: '#D97B6C',
};

export function conceptDefs(idp = '') {
  return `
<linearGradient id="${idp}g-hair" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#453845"/><stop offset="0.55" stop-color="#342A31"/><stop offset="1" stop-color="#251E25"/>
</linearGradient>
<radialGradient id="${idp}g-iris" cx="0.5" cy="0.38" r="0.62">
  <stop offset="0" stop-color="#7E8F5E"/><stop offset="0.62" stop-color="#64744A"/><stop offset="1" stop-color="#475436"/>
</radialGradient>
<linearGradient id="${idp}g-face" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#F7D7BA"/><stop offset="0.7" stop-color="#F5D3B4"/><stop offset="1" stop-color="#EBC49F"/>
</linearGradient>
<linearGradient id="${idp}g-shine" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.30"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
</linearGradient>
<radialGradient id="${idp}g-blush" cx="0.5" cy="0.5" r="0.5">
  <stop offset="0" stop-color="#F4A8A2" stop-opacity="0.62"/><stop offset="1" stop-color="#F4A8A2" stop-opacity="0"/>
</radialGradient>`;
}

// ═══════════ چشم — همان ساختار خانواده (نسخهٔ کانسپت، کم‌لایه‌تر) ═══════════
export function eyeConcept({ cx, cy, rx, ry, tilt = 0, look = [0, 0], idp = '', side = 'l' }) {
  const eo = side === 'l' ? -1 : 1;
  const E = [
    [cx - eo * rx * 0.88, cy - ry * 0.30],
    [cx - eo * rx * 0.40, cy - ry * 0.74],
    [cx + eo * rx * 0.08, cy - ry * 0.82],
    [cx + eo * rx * 0.52, cy - ry * 0.80],
    [cx + eo * rx * 0.99, cy - ry * 0.36],
  ];
  const lashTop = E.map(([x, y], i) => [x, y - [0.3, 0.62, 0.74, 0.70, 0.38][i]]);
  const lashBot = E.map(([x, y], i) => [x, y + [0.24, 0.30, 0.32, 0.30, 0.22][i]]);
  const lash = smooth([...lashTop, ...lashBot.slice().reverse()]);
  const white = smooth([
    [E[0][0] - eo * rx * 0.03, E[0][1] + 0.5],
    [E[1][0], E[1][1] - 0.32], [E[2][0], E[2][1] - 0.32], [E[3][0], E[3][1] - 0.32],
    [E[4][0] + eo * rx * 0.05, E[4][1] + 0.28],
    [cx + eo * rx * 0.52, cy + ry * 0.86], [cx, cy + ry * 1.00], [cx - eo * rx * 0.55, cy + ry * 0.84],
  ]);
  const ir = ry * 0.76;
  const ix = cx + look[0], iy = cy - ry * 0.02 + look[1];
  return G(`${idp}eye-${side}`, `rotate(${f(tilt)} ${f(cx)} ${f(cy)})`,
    P(white, '#FFFFFF') +
    G(`${idp}eye-${side}-iris`, `translate(${f(ix)} ${f(iy)})`,
      P(smoothCircle(0, 0, ir), `url(#${idp}g-iris)`) +
      P(`M${f(-ir)} ${f(-ir * 0.08)} C${f(-ir * 0.9)} ${f(-ir * 0.8)} ${f(ir * 0.9)} ${f(-ir * 0.8)} ${f(ir)} ${f(-ir * 0.08)} C${f(ir * 0.8)} ${f(-ir * 0.4)} ${f(-ir * 0.8)} ${f(-ir * 0.4)} ${f(-ir)} ${f(-ir * 0.08)} Z`, '#1E2415', 'opacity="0.24"') +
      S(smoothCircle(0, 0, ir - 0.5), C.irisDeep, 1, 'opacity="0.45"') +
      P(smoothCircle(0, 0, ir * 0.46), C.pupil) +
      P(smoothCircle(-ir * 0.30, -ir * 0.36, ir * 0.22), '#FFFFFF', 'opacity="0.95"') +
      P(smoothCircle(0, ir * 0.62, ir * 0.14), C.irisGlow, 'opacity="0.6"')) +
    S(opath([[cx + eo * rx * 0.44, cy + ry * 0.82], [cx - eo * rx * 0.06, cy + ry * 1.00], [cx - eo * rx * 0.46, cy + ry * 0.80]]), C.skinLine, rx * 0.075, 'opacity="0.45"') +
    P(lash, C.lash) +
    S(opath([[cx + eo * rx * 0.92, cy - ry * 0.5], [cx + eo * rx * 1.24, cy - ry * 0.88]]), C.lash, rx * 0.08),
    `data-origin="${f(cx)} ${f(cy)}"`);
}

// ═══════════ ابرو — جوانِ مؤنث: باریک، قوس نرم ═══════════
export function browConcept({ cx, cy, w = 24, flip = 1, idp = '', side = 'l' }) {
  const cl = flip === 1
    ? [[cx - w * 0.5, cy + 0.6], [cx - w * 0.15, cy - 1.9], [cx + w * 0.15, cy - 2.0], [cx + w * 0.5, cy - 0.2]]
    : [[cx - w * 0.5, cy - 0.2], [cx - w * 0.15, cy - 2.0], [cx + w * 0.15, cy - 1.9], [cx + w * 0.5, cy + 0.6]];
  const hh = [1.0, 1.9, 2.0, 1.0];
  const top = cl.map(([x, y], i) => [x, y - hh[i]]);
  const bot = cl.map(([x, y], i) => [x, y + hh[i]]);
  return G(`${idp}brow-${side}`, '', P(smooth([...top, ...bot.reverse()]), C.brow), `data-origin="${f(cx)} ${f(cy)}"`);
}

// ═══════════ بینی — دکمه‌ای جوان (الگوی هانا v2.3: بدون خط پل) ═══════════
export function noseConcept(cx, cy) {
  return P(smooth([[cx - 4.8, cy + 0.5], [cx - 2.7, cy + 2.8], [cx + 1.3, cy + 3.1], [cx + 4.6, cy + 1.6], [cx + 3.6, cy - 0.6], [cx + 0.7, cy - 1.3], [cx - 2.9, cy - 0.7]]), C.skinDeep, 'opacity="0.55"') +
    S(opath([[cx - 4.2, cy + 4.1], [cx, cy + 5.4], [cx + 4.2, cy + 4.1]]), C.skinLine, 1.8, 'opacity="0.55"') +
    P(smoothCircle(cx - 1.5, cy - 1.7, 1.2, true), '#FFF6EC', 'opacity="0.75"');
}

// ═══════════ دهان — همان خانوادهٔ شکل‌ها (زبان احساسی «دانشجوی شاد») ═══════════
export function mouthConcept(kind, { cx = 300, cy = 261, w = 34, open = 1 }) {
  const hw = w / 2;
  const k = kind;
  if (k === 'line-soft') return S(opath([[cx - hw * 0.7, cy - 0.3], [cx, cy + 1.8], [cx + hw * 0.7, cy - 0.3]]), C.mouthLine, 2.3);
  if (k === 'smile') return P(smooth([[cx - hw * 0.82, cy - 0.5], [cx - hw * 0.48, cy + 1.3], [cx, cy + 2.2], [cx + hw * 0.48, cy + 1.3], [cx + hw * 0.82, cy - 0.5], [cx + hw * 0.55, cy + 2.9], [cx, cy + 5.0], [cx - hw * 0.55, cy + 2.9]]), C.mouthLine);
  if (k === 'smile-big') return P(smooth([[cx - hw * 0.90, cy - 0.8], [cx - hw * 0.46, cy + 1.8], [cx, cy + 2.9], [cx + hw * 0.46, cy + 1.8], [cx + hw * 0.90, cy - 0.8], [cx + hw * 0.58, cy + 3.6], [cx, cy + 6.4], [cx - hw * 0.58, cy + 3.6]]), C.mouthLine);
  if (k === 'smile-open') {
    const o = 9 * open;
    return P(smooth([[cx - hw * 0.85, cy - 1], [cx, cy + 3], [cx + hw * 0.85, cy - 1], [cx + hw * 0.62, cy + o], [cx, cy + o + 3.4], [cx - hw * 0.62, cy + o]]), C.mouthIn) +
      P(smooth([[cx - hw * 0.72, cy], [cx, cy + 2.6], [cx + hw * 0.72, cy], [cx + hw * 0.6, cy + o * 0.34], [cx, cy + o * 0.42], [cx - hw * 0.6, cy + o * 0.34]]), C.teeth) +
      P(smooth([[cx - hw * 0.4, cy + o * 0.72], [cx, cy + o * 0.66], [cx + hw * 0.4, cy + o * 0.72], [cx, cy + o + 2.6]]), C.tongue, 'opacity="0.9"');
  }
  if (k === 'o-big') {
    const r = 9.5 * Math.max(0.5, open), my = cy - 2;
    return P(smooth([[cx, my - r * 0.9], [cx + r * 0.72, my], [cx, my + r * 1.05], [cx - r * 0.72, my]]), C.mouthIn);
  }
  if (k === 'o-small') {
    const r = 6 * Math.max(0.5, open), my = cy - 2;
    return P(smooth([[cx, my - r * 0.9], [cx + r * 0.72, my], [cx, my + r * 1.05], [cx - r * 0.72, my]]), C.mouthIn);
  }
  if (k === 'frown') return S(opath([[cx - hw * 0.70, cy + 2.6], [cx, cy - 2.4], [cx + hw * 0.70, cy + 2.6]]), C.mouthLine, 2.4);
  if (k === 'squiggle') return S(opath([[cx - hw * 0.8, cy + 1], [cx - hw * 0.35, cy - 3], [cx + hw * 0.1, cy + 2], [cx + hw * 0.5, cy - 2], [cx + hw * 0.85, cy + 1.5]]), C.mouthLine, 2.3);
  return S(opath([[cx - hw * 0.7, cy], [cx, cy + 2.4], [cx + hw * 0.7, cy]]), C.mouthLine, 2.6);
}

// ═══════════ درنای اوریگامی — نشانهٔ سرخ سورا (شکل زاویه‌دار، خوانا در ۴۸px) ═══════════
export function crane(idp = '', cx = 347, cy = 163, s = 1, rot = -8) {
  const b = C.red, d = C.redDeep;
  // بدنهٔ زاویه‌دار اوریگامی: بال، گردن-سر، دم — سه مثلث نرم
  const body = `M${f(cx - 13 * s)} ${f(cy + 6 * s)} L${f(cx - 3 * s)} ${f(cy - 2 * s)} L${f(cx + 11 * s)} ${f(cy + 5 * s)} L${f(cx - 13 * s)} ${f(cy + 6 * s)}`;
  const wing = `M${f(cx - 2 * s)} ${f(cy - 1 * s)} L${f(cx + 2 * s)} ${f(cy - 14 * s)} L${f(cx + 8 * s)} ${f(cy - 1 * s)}`;
  const neckHead = `M${f(cx + 9 * s)} ${f(cy + 3 * s)} L${f(cx + 16 * s)} ${f(cy - 10 * s)} L${f(cx + 19 * s)} ${f(cy - 7 * s)} L${f(cx + 14 * s)} ${f(cy + 5 * s)}`;
  const tail = `M${f(cx - 12 * s)} ${f(cy + 5 * s)} L${f(cx - 20 * s)} ${f(cy - 6 * s)} L${f(cx - 8 * s)} ${f(cy + 2 * s)}`;
  return G(`${idp}crane`, `rotate(${f(rot)} ${f(cx)} ${f(cy)})`,
    `<path d="${body}" fill="${b}" stroke="${d}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="${wing}" fill="${b}" stroke="${d}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="${neckHead}" fill="${b}" stroke="${d}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="${tail}" fill="${d}" opacity="0.9"/>` +
    `<circle cx="${f(cx + 16.5 * s)}" cy="${f(cy - 8.5 * s)}" r="${f(1.1 * s)}" fill="#FCF8EF"/>`,
    `data-origin="${f(cx)} ${f(cy)}"`);
}
