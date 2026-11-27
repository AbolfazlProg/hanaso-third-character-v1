// gen-product.mjs — ماکت محصول: صحنهٔ دیالوگ واقعی سورا در کارت مکالمهٔ اپ
// اجرا: node gen-product.mjs
import fs from 'node:fs';
import { svgDoc, G } from './core.mjs';
import { headDefs } from './sora-head.mjs';
import { characterFront } from './sora-body.mjs';

// خط واقعی سورا از first-meeting-01 (T4) + kana-welcome-01
const LINE_JA = 'はじめまして、ソラです';
const LINE_FA = 'از آشنایی‌تان خوشبختم؛ سورا هستم.';
const RUBY = 'はじめまして = از آشنایی‌تان خوشبختم';

const SORA = characterFront({
  browDyL: -1.5, browRotL: 2, browDyR: -1.5, browRotR: -2,
  eyeOpenL: 0.82, eyeOpenR: 0.82, squint: 0.55, pupilScale: 1.02, gaze: [1.2, -0.4],
  mouthKind: 'smile-open', mouthOpen: 0.8, blush: 0.15, extras: [], mouthAll: false,
});

const lblFa = (x, y, t, size, fill, w = '400') =>
  `<text x="${x}" y="${y}" font-family="system-ui, sans-serif" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="start" direction="rtl">${t}</text>`;
const lblJa = (x, y, t, size, fill, w = '700') =>
  `<text x="${x}" y="${y}" font-family="'Noto Sans JP', system-ui, sans-serif" font-size="${size}" font-weight="${w}" fill="${fill}">${t}</text>`;

// ═══ دسکتاپ ۱۲۸۰×۸۰۰ — صحنهٔ مکالمه روی کاغذ Aizen ═══
const DW = 1280, DH = 800;
const desktop = svgDoc(`0 0 ${DW} ${DH}`, `
<rect width="${DW}" height="${DH}" fill="#faf7ef"/>
<rect x="0" y="0" width="${DW}" height="64" fill="#173049"/>
${lblFa(DW - 28, 40, 'هاناسو — فصل ۰۲ · درس ۰۱: اولین مکالمه', 20, '#faf7ef', '800')}
<text x="28" y="40" font-family="system-ui" font-size="14" fill="#c9d8e4">HANASO · chapter 02 · dialogue</text>

<!-- نوار مراحل -->
<rect x="0" y="64" width="${DW}" height="6" fill="#e8e2d2"/>
<rect x="${DW - 260}" y="64" width="260" height="6" fill="#5a6b3a"/>

<!-- کارت مکالمهٔ نیلی -->
<rect x="90" y="110" width="1100" height="560" rx="18" fill="#16324a"/>
<rect x="90" y="110" width="1100" height="560" rx="18" fill="none" stroke="#0e2233" stroke-width="3"/>
<defs><linearGradient id="pcard" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#1d3d59"/><stop offset="1" stop-color="#122a3e"/>
</linearGradient></defs>
<rect x="90" y="110" width="1100" height="560" rx="18" fill="url(#pcard)" opacity="0.85"/>

<!-- شخصیت — سمت چپ کارت، هم‌مقیاس صحنه -->
${G('', 'translate(115 140) scale(0.95)', SORA)}

<!-- حباب گویندهٔ speaker-3 (زیتونی روشن روی نیلی) -->
<rect x="545" y="190" width="575" height="310" rx="16" fill="#b7cc93"/>
<rect x="545" y="190" width="575" height="310" rx="16" fill="none" stroke="#5a6b3a" stroke-width="3"/>
<path d="M545 300 L515 330 L545 350 Z" fill="#b7cc93" stroke="#5a6b3a" stroke-width="3" stroke-linejoin="round"/>
${lblFa(1095, 234, 'سورا', 22, '#22300f', '800')}
<text x="1095" y="262" font-family="system-ui" font-size="12" fill="#3e531f" text-anchor="start" direction="rtl">ソラ · companion-2</text>
${lblJa(585, 330, LINE_JA, 38, '#22300f', '800')}
${lblFa(1095, 392, LINE_FA, 24, '#31411a', '600')}
${lblFa(1095, 432, RUBY, 14, '#4a6329', '400')}

<!-- کنترل پخش -->
<circle cx="620" cy="580" r="28" fill="#5a6b3a"/>
<path d="M611 564 L643 580 L611 596 Z" fill="#faf7ef"/>
${lblFa(1095, 575, 'پخش صدا', 16, '#c9d8e4', '700')}
${lblFa(1095, 599, '東北きりたん · F0≈250Hz', 12, '#8ba6bd', '400')}

<!-- نوار پیشرفت دیالوگ -->
<rect x="585" y="635" width="510" height="8" rx="4" fill="#0e2233"/>
<rect x="1075" y="635" width="20" height="8" rx="4" fill="#b7cc93"/>
${lblFa(1095, 664, 'خط ۴ از ۱۳ · سرعت ۱٫۰× · زیرنویس فارسی: روشن', 13, '#8ba6bd', '400')}
`, { title: 'HANASO — سورا — ماکت محصول دسکتاپ', desc: 'صحنهٔ مکالمهٔ فصل ۲', defs: headDefs('s-') });
fs.writeFileSync(new URL('../svg/product-desktop.svg', import.meta.url), desktop);
console.log('✓ product-desktop.svg');

// ═══ موبایل ۳۹۰×۸۴۴ ═══
const MW = 390, MH = 844;
const mobile = svgDoc(`0 0 ${MW} ${MH}`, `
<rect width="${MW}" height="${MH}" fill="#faf7ef"/>
<rect x="0" y="0" width="${MW}" height="56" fill="#173049"/>
${lblFa(MW - 16, 36, 'درس ۰۱: اولین مکالمه', 17, '#faf7ef', '800')}
<rect x="0" y="56" width="${MW}" height="5" fill="#e8e2d2"/>
<rect x="${MW - 80}" y="56" width="80" height="5" fill="#5a6b3a"/>

<!-- کارت مکالمه -->
<rect x="14" y="80" width="362" height="560" rx="16" fill="#16324a"/>
<defs><linearGradient id="mcard" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#1d3d59"/><stop offset="1" stop-color="#122a3e"/>
</linearGradient></defs>
<rect x="14" y="80" width="362" height="560" rx="16" fill="url(#mcard)" opacity="0.85"/>

<!-- شخصیت — بالا و مرکز (چیدمان موبایل) -->
${G('', 'translate(120 88) scale(0.6)', SORA)}

<!-- حباب گوینده -->
<rect x="34" y="396" width="322" height="180" rx="14" fill="#b7cc93"/>
<rect x="34" y="396" width="322" height="180" rx="14" fill="none" stroke="#5a6b3a" stroke-width="2.5"/>
<path d="M262 396 L250 336 L284 396 Z" fill="#b7cc93" stroke="#5a6b3a" stroke-width="2.5" stroke-linejoin="round"/>
${lblFa(342, 424, 'سورا · ソラ', 15, '#22300f', '800')}
${lblJa(52, 472, LINE_JA, 24, '#22300f', '800')}
${lblFa(342, 512, LINE_FA, 16, '#31411a', '600')}
${lblFa(342, 546, 'سرعت ۱٫۰× · زیرنویس: روشن', 11, '#4a6329', '400')}

<!-- کنترل -->
<circle cx="70" cy="616" r="24" fill="#5a6b3a"/>
<path d="M62 602 L88 616 L62 630 Z" fill="#faf7ef"/>
<rect x="112" y="611" width="228" height="10" rx="5" fill="#0e2233"/>
<rect x="270" y="611" width="70" height="10" rx="5" fill="#b7cc93"/>
${lblFa(340, 656, 'خط ۴ از ۱۳', 12, '#8ba6bd', '400')}

<!-- ناوبری پایین -->
<rect x="0" y="776" width="${MW}" height="68" fill="#ffffff"/>
<rect x="0" y="776" width="${MW}" height="2" fill="#d8d0c0"/>
${lblFa(MW / 2, 812, 'مسیر یادگیری', 13, '#5a5347', '700', 'middle')}
${lblFa(MW / 2, 834, 'فصل ۰۲ — گفتار پایه', 11, '#8a8072', '400', 'middle')}
`, { title: 'HANASO — سورا — ماکت محصول موبایل', desc: 'صحنهٔ مکالمه — ۳۹۰px', defs: headDefs('s-') });
fs.writeFileSync(new URL('../svg/product-mobile.svg', import.meta.url), mobile);
console.log('✓ product-mobile.svg');
