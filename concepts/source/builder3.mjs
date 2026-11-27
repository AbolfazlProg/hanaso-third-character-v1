// builder3.mjs — مونتاژ سه کانسپت «سورا» (شخصیت سوم HANASO)
// چهره/چشم/پوست مشترک (قواعد خانواده)؛ مو/لباس/نشانه متغیر بین A/B/C.
// z-order: تنه → موی پشت → گوش → صورت → اجزا → موی جلو + نشانه → بافت‌های روی سینه
import { f, smooth, open as opath, catmull, sliver, tube, P, S, G, smoothCircle } from './core.mjs';
import { C, eyeConcept, browConcept, noseConcept, mouthConcept, crane } from './kit3.mjs';

const INKH = C.inkHair, INKC = C.inkCloth;

// ═══════════ ریتم عمودی صورت — هم‌تراز خانواده (هانا/یامادا)، پلکان جوان ═══════════
// موی بالا ۱۳۳-۱۳۴ | خط رویش ~۱۸۵ | ابرو ۲۰۲.۵ | چشم ۲۱۸ | بینی ۲۳۶ | دهان ۲۶۱ | چانه ۲۶۹
export const GEOM = {
  eyes: { cxL: 273, cxR: 327, cy: 218, rx: 13.6, ry: 10.2 },
  brows: { cy: 202.5, w: 24 },
  nose: 236,
  mouth: { cy: 261, w: 34 },
};

// صورت — بیضیِ قلب‌گونِ جوان (عرض ~۱۰۶)
export const FACE = [
  [300, 147], [319, 151], [335, 160], [347, 177], [352, 197], [353, 216], [350, 234], [345, 248], [334, 259], [318, 266],
  [300, 269], [282, 266], [266, 259], [255, 248], [250, 234], [247, 216], [248, 197], [253, 177], [265, 160], [281, 151],
];

// ═══════════ صورت مشترک (بدون مو) + گردن ═══════════
export function faceShared(idp = '', opts = {}) {
  const gaze = opts.gaze || [0, 0];
  const mouthKind = opts.mouthKind || 'smile';
  const blush = opts.blush ?? 0.15;
  const FACE_INK = '#AD7B5C';
  const parts = [];
  parts.push(G(`${idp}ears`, '',
    P(smooth([[244, 208], [252, 206], [255, 218], [251, 230], [244, 231], [241, 219]]), C.skin) +
    S(smooth([[244, 208], [252, 206], [255, 218], [251, 230], [244, 231], [241, 219]]), C.skinLine, 1.6) +
    P(smooth([[356, 208], [348, 206], [345, 218], [349, 230], [356, 231], [359, 219]]), C.skin) +
    S(smooth([[356, 208], [348, 206], [345, 218], [349, 230], [356, 231], [359, 219]]), C.skinLine, 1.6)));
  parts.push(G(`${idp}face`, '',
    P(smooth(FACE), `url(#${idp}g-face)`) +
    S(smooth(FACE), FACE_INK, 1.6) +
    P(sliver([[254, 212], [251, 232], [258, 248]], 7), C.skinSh, 'opacity="0.25"') +
    P(sliver([[346, 212], [349, 232], [342, 248]], 7), C.skinSh, 'opacity="0.25"')));
  if (blush > 0.02) {
    parts.push(G(`${idp}blush`, '',
      P(smoothCircle(258, 242, 11, true), `url(#${idp}g-blush)`) +
      P(smoothCircle(342, 242, 11, true), `url(#${idp}g-blush)`), `opacity="${f(Math.min(1, blush))}"`));
  }
  parts.push(eyeConcept({ cx: GEOM.eyes.cxL, cy: GEOM.eyes.cy, rx: GEOM.eyes.rx, ry: GEOM.eyes.ry, tilt: 2.2, look: gaze, idp, side: 'l' }));
  parts.push(eyeConcept({ cx: GEOM.eyes.cxR, cy: GEOM.eyes.cy, rx: GEOM.eyes.rx, ry: GEOM.eyes.ry, tilt: -2.2, look: gaze, idp, side: 'r' }));
  parts.push(browConcept({ cx: GEOM.eyes.cxL + 1, cy: GEOM.brows.cy, w: GEOM.brows.w, flip: 1, idp, side: 'l' }));
  parts.push(browConcept({ cx: GEOM.eyes.cxR - 1, cy: GEOM.brows.cy, w: GEOM.brows.w, flip: -1, idp, side: 'r' }));
  parts.push(G(`${idp}nose`, '', noseConcept(300, GEOM.nose)));
  parts.push(G(`${idp}mouth`, '', mouthConcept(mouthKind, { cx: 300, cy: GEOM.mouth.cy, w: GEOM.mouth.w })));
  return parts.join('');
}

// گردن جوان + سایهٔ فک
export function neckShared(idp = '') {
  return G(`${idp}neck`, '',
    P(smooth([[287, 256], [313, 256], [315, 266], [317, 286], [283, 286], [285, 266]]), C.skin) +
    S(smooth([[287, 256], [285, 266], [283, 286]]), '#AD7B5C', 1.6) +
    S(smooth([[313, 256], [315, 266], [317, 286]]), '#AD7B5C', 1.6) +
    P(smooth([[292, 259], [300, 264], [308, 259], [310, 266], [300, 271], [290, 266]]), C.skinSh, 'opacity="0.28"'));
}

// ═══════════════════════════════════════════════════════════════
// کانسپت A — «باب + چتری صاف + سالوپت زیتونی» — پیشنهاد اصلی
// ═══════════════════════════════════════════════════════════════
export function hairBackA(idp = '') {
  const mass = [
    [300, 133], [324, 137], [340, 148], [350, 164], [353, 184], [354, 206], [353, 228], [350, 246], [346, 256],
    [300, 262], [254, 256], [250, 246], [247, 228], [246, 206], [247, 184], [250, 164], [260, 148], [276, 137],
  ];
  return G(`${idp}hair-back`, '',
    P(smooth(mass), `url(#${idp}g-hair)`) +
    S(opath(mass.slice(0, 8)), INKH, 2.2) +
    S(opath([mass[10], mass[11], mass[12], mass[13], mass[14], mass[15], mass[16], mass[17], mass[0]]), INKH, 2.2) +
    P(sliver([[251, 220], [249, 240], [253, 252]], 4), '#241B24', 'opacity="0.4"') +
    P(sliver([[349, 220], [351, 240], [347, 252]], 4), '#241B24', 'opacity="0.4"'),
    'data-pivot-px="300 196"');
}

export function hairFrontA(idp = '') {
  // چتری کامل صاف — لبهٔ پایین با دو فرورفتگی ظریف؛ لکه‌های گونهٔ باب
  const mass = [
    [300, 133], [322, 136], [339, 146], [349, 162], [353, 182], [354, 202], [353, 214], [350, 222], [346, 226],
    [342, 214], [341, 202],
    [338, 190], [326, 185], [312, 184], [298, 184], [284, 185], [272, 187], [262, 191], [257, 196],
    [254, 210], [253, 222], [250, 226], [247, 222], [246, 214], [247, 202], [248, 182], [252, 162], [262, 146], [279, 136],
  ];
  const outerR = mass.slice(0, 9);
  const outerL = [mass[22], mass[23], mass[24], mass[25], mass[26], mass[27], mass[28], mass[0]];
  const detail =
    // بافت چتری — دو تار افقی ظریف (داخل حجم)
    S(opath([[268, 190], [280, 187], [292, 186]]), C.hairDeep, 1.1, 'opacity="0.45"') +
    S(opath([[310, 186], [322, 187], [334, 191]]), C.hairDeep, 1.1, 'opacity="0.45"') +
    // لکه‌های گونهٔ باب — تارهای کناری
    S(opath([[252, 200], [251, 212], [253, 222]]), C.hairHi, 1.2, 'opacity="0.4"') +
    S(opath([[348, 200], [349, 212], [347, 222]]), C.hairHi, 1.2, 'opacity="0.4"') +
    // برق تاج
    P(smooth([[272, 154], [300, 140], [328, 152], [328, 158], [300, 147], [272, 161]]), `url(#${idp}g-shine)`, 'opacity="0.55"') +
    // ریم‌لایت بنفش-گرم بال-چپ
    S(opath([[268, 158], [284, 145], [302, 140]]), C.hairGlow, 2.6, 'opacity="0.5"');
  return G(`${idp}hair-front`, '',
    P(smooth(mass), `url(#${idp}g-hair)`) +
    S(opath(outerR), INKH, 2.2) +
    S(opath(outerL), INKH, 2.2) +
    detail,
    'data-pivot-px="300 170"');
}

export function torsoA(idp = '') {
  const B = [];
  // آستین‌های تی‌شرت کرم — زیر تنه (قاعدهٔ Union)
  const arm = (sideX, dir, side) => G(`${idp}rig-arm-${side}`, '',
    P(smooth([
      [sideX + dir * 13, 322], [sideX + dir * 14, 352], [sideX + dir * 12, 380], [sideX + dir * 11, 402],
      [sideX - dir * 11, 402], [sideX - dir * 10, 376], [sideX - dir * 13, 344], [sideX - dir * 12, 324],
    ]), C.tee) +
    S(smooth([[sideX - dir * 12, 324], [sideX - dir * 13, 344], [sideX - dir * 10, 376], [sideX - dir * 11, 402]]), INKC, 2.0) +
    // راه‌راه مچ — اکوی نیلی Aizen روی آستین
    P(smooth([[sideX - dir * 11, 386], [sideX + dir * 11, 386], [sideX + dir * 10.5, 391], [sideX - dir * 10.5, 391]]), C.stripe, 'opacity="0.75"') +
    P(smooth([[sideX - dir * 11, 394], [sideX + dir * 11, 394], [sideX + dir * 10.5, 399], [sideX - dir * 10.5, 399]]), C.stripe, 'opacity="0.6"') +
    P(sliver([[sideX - dir * 6, 340], [sideX - dir * 7, 370], [sideX - dir * 6, 396]], 5), C.teeSh, 'opacity="0.35"'),
    `data-pivot-px="${f(sideX)} 328"`);
  B.push(arm(238, 1, 'r'));
  B.push(arm(362, -1, 'l'));
  // تی‌شرت — بالاتنه (زیر سالوپت)
  const tee = [[270, 292], [300, 288], [330, 292], [352, 304], [360, 328], [364, 356], [366, 384], [366, 402], [234, 402], [234, 384], [236, 356], [240, 328], [248, 304]];
  B.push(G(`${idp}rig-chest`, '',
    P(smooth(tee), C.tee) +
    S(smooth(tee), INKC, 2.2) +
    // یقهٔ گرد تی‌شرت
    S(opath([[283, 290], [300, 300], [317, 290]]), INKC, 1.8) +
    // راه‌های عمودی‌نما (افقی روی بدنه) — فقط ناحیهٔ پیدا بالای سینه
    P(smooth([[254, 310], [346, 310], [346, 315], [254, 315]]), C.stripe, 'opacity="0.55"') +
    P(smooth([[250, 320], [350, 320], [350, 325], [250, 325]]), C.stripe, 'opacity="0.45"'),
    'data-pivot-px="300 338"'));
  // سالوپت — بندها + سینه‌بند (bib)
  B.push(G(`${idp}salopette`, '',
    // بند راست (از شانهٔ چپ بیننده)
    P(smooth([[266, 300], [272, 298], [286, 326], [280, 330], [266, 304]]), C.salopette) +
    S(smooth([[266, 300], [272, 298], [286, 326], [280, 330]]), INKC, 1.8) +
    // بند چپ
    P(smooth([[334, 300], [328, 298], [314, 326], [320, 330], [334, 304]]), C.salopette) +
    S(smooth([[334, 300], [328, 298], [314, 326], [320, 330]]), INKC, 1.8) +
    // دکمهٔ اتصال بند
    P(smoothCircle(283, 329, 2.6), C.red) + S(smoothCircle(283, 329, 2.6), C.redDeep, 0.8) +
    P(smoothCircle(317, 329, 2.6), C.red) + S(smoothCircle(317, 329, 2.6), C.redDeep, 0.8) +
    // بدنهٔ اصلی + سینه‌بند
    P(smooth([[252, 330], [300, 324], [348, 330], [356, 344], [360, 372], [362, 402], [238, 402], [240, 372], [244, 344]]), C.salopette) +
    S(smooth([[252, 330], [300, 324], [348, 330], [356, 344], [360, 372], [362, 402]]), INKC, 2.2) +
    S(smooth([[362, 402], [238, 402], [240, 372]]), INKC, 2.0, 'opacity="0.85"') +
    // لبهٔ بالای سینه‌بند — دوخت
    S(opath([[262, 330], [300, 326], [338, 330]]), C.salopetteDeep, 1.5, 'opacity="0.7"') +
    // جیب سینه با لبهٔ سرخ — اکوی سرخ گروه
    P(smooth([[276, 348], [300, 346], [324, 348], [325, 374], [300, 377], [275, 374]]), C.salopetteSh) +
    S(smooth([[276, 348], [300, 346], [324, 348], [325, 374], [300, 377], [275, 374]]), INKC, 1.5) +
    S(opath([[276, 348], [300, 346], [324, 348]]), C.red, 2.0) +
    // سایه‌های نرم
    P(sliver([[246, 344], [242, 380], [245, 402]], 7), C.salopetteDeep, 'opacity="0.45"') +
    P(sliver([[354, 344], [358, 380], [355, 402]], 7), C.salopetteDeep, 'opacity="0.5"') +
    S(opath([[258, 388], [270, 392], [282, 393]]), '#322D1E', 1.2, 'opacity="0.4"') +
    S(opath([[342, 388], [330, 392], [318, 393]]), '#322D1E', 1.2, 'opacity="0.4"')));
  // شیب گردن→شانه
  B.push(S(opath([[272, 292], [264, 300], [252, 308]]), C.teeSh, 2.0, 'opacity="0.4"') +
    S(opath([[328, 292], [336, 300], [348, 308]]), C.teeSh, 2.0, 'opacity="0.4"'));
  return G(`${idp}rig-torso`, '', B.join(''), 'data-pivot-px="300 500"');
}

export function conceptA(idp = '', opts = {}) {
  return G(`${idp}rig-root`, '',
    neckShared(idp) + torsoA(idp) +
    hairBackA(idp) + faceShared(idp, opts) + hairFrontA(idp) + crane(idp, 346, 160, 1, -8));
}

// ═══════════════════════════════════════════════════════════════
// کانسپت B — «دوسیخک + هودی زیتونی» — ورزشی-شاد
// ═══════════════════════════════════════════════════════════════
export function hairBackB(idp = '') {
  const mass = [
    [300, 132], [326, 137], [342, 150], [351, 168], [353, 190], [352, 210], [349, 224], [300, 228], [251, 224], [248, 210], [247, 190], [249, 168], [258, 150], [274, 137],
  ];
  return G(`${idp}hair-back`, '',
    P(smooth(mass), `url(#${idp}g-hair)`) +
    S(opath(mass.slice(0, 7)), INKH, 2.2) +
    S(opath([mass[9], mass[10], mass[11], mass[12], mass[13], mass[0]]), INKH, 2.2),
    'data-pivot-px="300 196"');
}

export function hairFrontB(idp = '') {
  // چتری پنجره‌ای مورب — پیشانی در مرکز پیدا
  const mass = [
    [300, 132], [324, 136], [340, 147], [350, 164], [353, 186], [352, 206], [350, 220], [347, 226],
    [344, 216], [343, 204], [340, 192],
    [330, 180], [316, 176], [300, 178], [288, 182], [279, 190], [273, 200], [270, 212], [268, 224], [265, 228], [262, 222], [261, 210], [262, 196], [266, 178], [274, 158], [286, 142],
  ];
  const outerR = mass.slice(0, 8);
  const outerL = [mass[18], mass[19], mass[20], mass[21], mass[22], mass[23], mass[24], mass[25], mass[0]];
  const detail =
    S(opath([[296, 176], [290, 186], [286, 198]]), C.hairDeep, 1.2, 'opacity="0.5"') +
    S(opath([[312, 178], [318, 186], [322, 196]]), C.hairDeep, 1.2, 'opacity="0.45"') +
    S(opath([[300, 172], [300, 180]]), C.hairDeep, 1.1, 'opacity="0.4"') +
    P(smooth([[268, 154], [300, 140], [330, 152], [330, 158], [300, 147], [268, 160]]), `url(#${idp}g-shine)`, 'opacity="0.55"') +
    S(opath([[268, 158], [284, 145], [302, 140]]), C.hairGlow, 2.6, 'opacity="0.5"');
  return G(`${idp}hair-front`, '',
    P(smooth(mass), `url(#${idp}g-hair)`) +
    S(opath(outerR), INKH, 2.2) + S(opath(outerL), INKH, 2.2) + detail,
    'data-pivot-px="300 170"');
}

function braid(idp, x, dir) {
  // دوسیخک جلوی سینه — لولهٔ باریک‌شونده با بندهای بافت + گرهٔ سرخ
  const segs = [
    S(smooth([[x - 8, 232], [x - 9, 262], [x - 7, 292]]), INKH, 1.6, 'opacity="0.75"'),
    S(smooth([[x + 8, 232], [x + 9, 262], [x + 7, 292]]), INKH, 1.6, 'opacity="0.75"'),
  ];
  for (let i = 0; i < 5; i++) {
    const y = 240 + i * 30;
    segs.push(S(opath([[x - dir * 7, y], [x, y + 9], [x + dir * 7, y + 2]]), C.hairDeep, 1.7, 'opacity="0.8"'));
    segs.push(S(opath([[x + dir * 7, y + 14], [x, y + 23], [x - dir * 7, y + 16]]), C.hairDeep, 1.7, 'opacity="0.8"'));
  }
  // نوک + گرهٔ سرخ
  const tip = P(smooth([[x - 6, 382], [x, 396], [x + 6, 382], [x + 4, 372], [x - 4, 372]]), `url(#${idp}g-hair)`) + S(smooth([[x - 6, 382], [x, 396], [x + 6, 382]]), INKH, 1.6);
  const tie = P(smooth([[x - 8, 372], [x + 8, 372], [x + 6, 382], [x - 6, 382]]), C.red) + S(smooth([[x - 8, 372], [x + 8, 372], [x + 6, 382], [x - 6, 382]]), C.redDeep, 1.1);
  return G(`${idp}braid-${dir > 0 ? 'l' : 'r'}`,
    tube([[x, 226, 17], [x + dir * 1, 258, 16], [x, 290, 15], [x, 322, 14], [x, 354, 13], [x, 378, 11]], { cap1: false }) === '' ? '' : P(tube([[x, 226, 17], [x + dir * 1, 258, 16], [x, 290, 15], [x, 322, 14], [x, 354, 13], [x, 378, 11]], { cap0: false, cap1: false }), `url(#${idp}g-hair)`) +
    S(opath([[x - 8.5, 230], [x - 9.5, 262], [x - 7.5, 294], [x - 7.5, 340]]), INKH, 1.8) +
    S(opath([[x + 8.5, 230], [x + 9.5, 262], [x + 7.5, 294], [x + 7.5, 340]]), INKH, 1.8) +
    segs.join('') + tip + tie,
    `data-pivot-px="${f(x)} 232"`);
}

export function torsoB(idp = '') {
  const B = [];
  const arm = (sideX, dir, side) => G(`${idp}rig-arm-${side}`, '',
    P(smooth([
      [sideX + dir * 14, 324], [sideX + dir * 15, 352], [sideX + dir * 13, 380], [sideX + dir * 12, 402],
      [sideX - dir * 10, 402], [sideX - dir * 9, 376], [sideX - dir * 12, 344], [sideX - dir * 13, 326],
    ]), C.hoodie) +
    S(smooth([[sideX - dir * 13, 326], [sideX - dir * 12, 344], [sideX - dir * 9, 376], [sideX - dir * 10, 402]]), INKC, 2.0) +
    P(sliver([[sideX - dir * 6, 342], [sideX - dir * 7, 372], [sideX - dir * 6, 398]], 5), C.hoodieSh, 'opacity="0.4"') +
    // مچ با سرآستین
    P(smooth([[sideX - dir * 11, 388], [sideX + dir * 12, 388], [sideX + dir * 11.5, 400], [sideX - dir * 10.5, 400]]), C.tee) +
    S(opath([[sideX - dir * 11, 388], [sideX + dir * 12, 388]]), INKC, 1.6, 'opacity="0.7"'),
    `data-pivot-px="${f(sideX)} 330"`);
  B.push(arm(240, 1, 'r'));
  B.push(arm(360, -1, 'l'));
  // هودی — بدنه + کلاهِ پشت گردن + زندها
  const body = [[268, 296], [300, 292], [332, 296], [354, 308], [362, 330], [364, 358], [366, 384], [366, 402], [234, 402], [234, 384], [236, 358], [238, 330], [246, 308]];
  B.push(G(`${idp}rig-chest`, '',
    P(smooth(body), C.hoodie) +
    S(smooth(body), INKC, 2.2) +
    // کلاهِ افتادهٔ پشت گردن
    P(smooth([[282, 292], [300, 284], [318, 292], [322, 306], [300, 302], [278, 306]]), C.hoodieSh) +
    S(smooth([[282, 292], [300, 284], [318, 292], [322, 306]]), INKC, 1.8) +
    // یقهٔ گرد + زندها
    S(opath([[281, 294], [300, 303], [319, 294]]), INKC, 1.8) +
    S(opath([[293, 304], [291, 332]]), C.tee, 2.4) +
    S(opath([[307, 304], [309, 332]]), C.tee, 2.4) +
    P(smoothCircle(291, 336, 2.2), C.teeSh) + P(smoothCircle(309, 336, 2.2), C.teeSh) +
    // جیب کانگرو + سایه
    S(opath([[268, 366], [278, 360], [290, 366]]), INKC, 1.5, 'opacity="0.7"') +
    S(opath([[310, 366], [322, 360], [332, 366]]), INKC, 1.5, 'opacity="0.7"') +
    S(opath([[272, 368], [300, 362], [328, 368]]), INKC, 1.5, 'opacity="0.6"') +
    P(sliver([[244, 340], [240, 380], [243, 402]], 7), C.hoodieSh, 'opacity="0.45"') +
    P(sliver([[356, 340], [360, 380], [357, 402]], 7), C.hoodieSh, 'opacity="0.5"')));
  B.push(S(opath([[270, 296], [262, 304], [250, 312]]), C.hoodieSh, 2.0, 'opacity="0.4"') +
    S(opath([[330, 296], [338, 304], [350, 312]]), C.hoodieSh, 2.0, 'opacity="0.4"'));
  return G(`${idp}rig-torso`, '', B.join(''), 'data-pivot-px="300 500"');
}

export function conceptB(idp = '', opts = {}) {
  return G(`${idp}rig-root`, '',
    neckShared(idp) + torsoB(idp) +
    hairBackB(idp) + faceShared(idp, opts) + hairFrontB(idp) +
    braid(idp, 245, 1) + braid(idp, 355, -1));
}

// ═══════════════════════════════════════════════════════════════
// کانسپت C — «بره + موی شانه‌ای با ته‌برجسته + جکت زیتونی» — هنرجو
// ═══════════════════════════════════════════════════════════════
export function hairBackC(idp = '') {
  const mass = [
    [300, 133], [327, 138], [344, 152], [353, 172], [355, 196], [354, 220], [352, 244], [350, 266], [351, 284], [354, 296], [348, 302],
    [300, 306], [252, 302], [246, 296], [249, 284], [250, 266], [248, 244], [246, 220], [245, 196], [247, 172], [256, 152], [273, 138],
  ];
  return G(`${idp}hair-back`, '',
    P(smooth(mass), `url(#${idp}g-hair)`) +
    S(opath(mass.slice(0, 10)), INKH, 2.2) +
    S(opath([mass[12], mass[13], mass[14], mass[15], mass[16], mass[17], mass[18], mass[19], mass[20], mass[21], mass[0]]), INKH, 2.2) +
    // ته‌برجستهٔ بیرون‌رو
    S(opath([[252, 290], [246, 300], [250, 310]]), INKH, 1.8, 'opacity="0.6"') +
    S(opath([[348, 290], [354, 300], [350, 310]]), INKH, 1.8, 'opacity="0.6"'),
    'data-pivot-px="300 196"');
}

export function hairFrontC(idp = '') {
  // چتری مورب یک‌طرفه
  const mass = [
    [300, 133], [323, 136], [339, 146], [349, 163], [352, 184], [351, 202], [349, 216], [345, 224],
    [342, 212], [341, 200],
    [336, 188], [322, 182], [306, 181], [291, 183], [278, 188], [269, 196], [263, 206], [261, 218], [258, 224], [255, 218], [254, 206], [256, 190], [262, 172], [272, 154], [285, 141],
  ];
  const outerR = mass.slice(0, 8);
  const outerL = [mass[17], mass[18], mass[19], mass[20], mass[21], mass[22], mass[23], mass[24], mass[0]];
  const detail =
    S(opath([[290, 184], [298, 180], [308, 180]]), C.hairDeep, 1.1, 'opacity="0.45"') +
    S(opath([[274, 192], [270, 202], [268, 214]]), C.hairDeep, 1.2, 'opacity="0.5"') +
    S(opath([[330, 186], [336, 192], [339, 200]]), C.hairDeep, 1.1, 'opacity="0.45"') +
    P(smooth([[270, 154], [300, 140], [328, 152], [328, 158], [300, 147], [270, 160]]), `url(#${idp}g-shine)`, 'opacity="0.55"') +
    S(opath([[268, 158], [284, 145], [302, 140]]), C.hairGlow, 2.6, 'opacity="0.5"');
  // بره — سایه‌روشن روشن، کج، با دکمهٔ سرخ
  const beret = G(`${idp}beret`, 'rotate(-10 300 150)',
    P(smooth([[266, 158], [270, 142], [284, 130], [304, 126], [324, 132], [338, 146], [340, 162], [330, 170], [306, 174], [282, 172], [268, 168]]), C.beret) +
    S(smooth([[266, 158], [270, 142], [284, 130], [304, 126], [324, 132], [338, 146], [340, 162], [330, 170], [306, 174], [282, 172], [268, 168]]), INKH, 2.2) +
    P(smooth([[270, 156], [282, 144], [302, 137], [322, 142], [332, 154], [322, 150], [302, 144], [282, 149]]), C.beretSh, 'opacity="0.5"') +
    S(opath([[272, 162], [288, 172], [308, 175], [326, 170]]), C.beretSh, 1.5, 'opacity="0.7"') +
    P(smoothCircle(303, 122, 3.4), C.red) + S(smoothCircle(303, 122, 3.4), C.redDeep, 0.9));
  return G(`${idp}hair-front`, '',
    P(smooth(mass), `url(#${idp}g-hair)`) +
    S(opath(outerR), INKH, 2.2) + S(opath(outerL), INKH, 2.2) + detail + beret,
    'data-pivot-px="300 170"');
}

export function torsoC(idp = '') {
  const B = [];
  const arm = (sideX, dir, side) => G(`${idp}rig-arm-${side}`, '',
    P(smooth([
      [sideX + dir * 14, 320], [sideX + dir * 15, 350], [sideX + dir * 13, 378], [sideX + dir * 12, 402],
      [sideX - dir * 10, 402], [sideX - dir * 9, 376], [sideX - dir * 12, 344], [sideX - dir * 13, 322],
    ]), C.jacket) +
    S(smooth([[sideX - dir * 13, 322], [sideX - dir * 12, 344], [sideX - dir * 9, 376], [sideX - dir * 10, 402]]), INKC, 2.0) +
    // سرآستین + راه مچ
    P(smooth([[sideX - dir * 12, 386], [sideX + dir * 13, 386], [sideX + dir * 12, 402], [sideX - dir * 11, 402]]), C.tee) +
    P(smooth([[sideX - dir * 11, 390], [sideX + dir * 12, 390], [sideX + dir * 11.5, 394], [sideX - dir * 10.5, 394]]), C.stripe, 'opacity="0.7"') +
    P(sliver([[sideX - dir * 6, 340], [sideX - dir * 7, 370], [sideX - dir * 6, 396]], 5), C.jacketSh, 'opacity="0.4"'),
    `data-pivot-px="${f(sideX)} 326"`);
  B.push(arm(240, 1, 'r'));
  B.push(arm(360, -1, 'l'));
  // تی‌شرت زیر — یقهٔ گرد
  const tee = [[272, 294], [300, 290], [328, 294], [348, 306], [356, 330], [360, 358], [362, 384], [362, 402], [238, 402], [238, 384], [240, 358], [244, 330], [252, 306]];
  B.push(G(`${idp}rig-chest`, '',
    P(smooth(tee), C.tee) + S(smooth(tee), INKC, 2.2) +
    S(opath([[284, 292], [300, 302], [316, 292]]), INKC, 1.8) +
    P(smooth([[256, 312], [344, 312], [344, 317], [256, 317]]), C.stripe, 'opacity="0.55"') +
    P(smooth([[252, 322], [348, 322], [348, 327], [252, 327]]), C.stripe, 'opacity="0.45"'),
    'data-pivot-px="300 338"'));
  // جکت زیتونی — باز، با یقهٔ برگردان و لبهٔ مرکزی
  B.push(G(`${idp}jacket`, '',
    P(smooth([[258, 300], [272, 294], [286, 306], [296, 318], [296, 402], [240, 402], [240, 372], [244, 336], [250, 312]]), C.jacket) +
    S(smooth([[258, 300], [272, 294], [286, 306], [296, 318], [296, 402]]), INKC, 2.2) +
    S(smooth([[296, 402], [240, 402], [240, 372], [244, 336], [250, 312]]), INKC, 2.0, 'opacity="0.85"') +
    // یقهٔ برگردان
    P(smooth([[258, 300], [274, 316], [286, 330], [296, 340], [294, 318], [284, 306], [270, 296]]), C.jacketSh) +
    S(smooth([[258, 300], [274, 316], [286, 330], [296, 340]]), INKC, 1.8) +
    P(smooth([[342, 300], [326, 294], [312, 306], [302, 318], [302, 402], [358, 402], [358, 372], [354, 336], [348, 312]]), C.jacket) +
    S(smooth([[342, 300], [326, 294], [312, 306], [302, 318], [302, 402]]), INKC, 2.2) +
    S(smooth([[302, 402], [358, 402], [358, 372], [354, 336], [348, 312]]), INKC, 2.0, 'opacity="0.85"') +
    P(smooth([[342, 300], [326, 316], [314, 330], [302, 340], [304, 318], [314, 306], [328, 296]]), C.jacketSh) +
    S(smooth([[342, 300], [326, 316], [314, 330], [302, 340]]), INKC, 1.8) +
    // دکمهٔ سینه (اکوی سرخ) + سایه‌ها
    P(smoothCircle(320, 352, 2.8), C.red) + S(smoothCircle(320, 352, 2.8), C.redDeep, 0.9) +
    P(sliver([[246, 340], [242, 378], [245, 402]], 7), C.jacketDeep, 'opacity="0.45"') +
    P(sliver([[354, 340], [358, 378], [355, 402]], 7), C.jacketDeep, 'opacity="0.5"')));
  B.push(S(opath([[270, 292], [262, 300], [250, 308]]), C.teeSh, 2.0, 'opacity="0.4"') +
    S(opath([[328, 292], [336, 300], [348, 308]]), C.teeSh, 2.0, 'opacity="0.4"'));
  return G(`${idp}rig-torso`, '', B.join(''), 'data-pivot-px="300 500"');
}

export function conceptC(idp = '', opts = {}) {
  return G(`${idp}rig-root`, '',
    neckShared(idp) + torsoC(idp) +
    hairBackC(idp) + faceShared(idp, opts) + hairFrontC(idp));
}

export const CONCEPTS = {
  a: { build: conceptA, name: 'کانسپت A — باب + چتری صاف + سالوپت زیتونی (درنای سرخ روی مو)' },
  b: { build: conceptB, name: 'کانسپت B — دوسیخک + چتری پنجره‌ای + هودی زیتونی (گره‌های سرخ)' },
  c: { build: conceptC, name: 'کانسپت C — برهٔ سیج + چتری مورب + جکت زیتونی (دکمهٔ سرخ)' },
};
