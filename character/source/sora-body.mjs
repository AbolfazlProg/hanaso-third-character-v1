// sora-body.mjs — بدن، لباس و مونتاژ «سورا» (شخصیت سوم HANASO) — نیم‌تنه
// کانسپت A منتخب (باب + چتری صاف + سالوپت زیتونی) — همان قاب و مقیاس صحنهٔ خانواده.
// Rig: #rig-root > #rig-torso{#neck, #rig-arm-r/l, #rig-chest} + #rig-head{#hair-back,
// #ears, #face{#blush,#eye-*,#brow-*,#nose,#mouth}, #hair-front{#crane}}
// Z-order (الگوی خانواده): موی پشت → گوش → صورت → اجزا → موی جلو (+ درنا) → extras
// v1.0-fixes (R1/R2 VLM): سینه‌بند سالوپت باریک‌تر (جای «پیش‌بند» مال یامادا) ·
// بندها اتصال بصری واضح به bib · راه‌های تی‌شرت فقط روی ناحیهٔ پیدا · یقهٔ تمیز
import { f, smooth, open as opath, sliver, P, S, G, smoothCircle } from './core.mjs';
import { C, eyeRig, browRig, nose, mouthRig, crane, extras } from './sora-head.mjs';

const INKH = C.inkHair, INKC = C.inkCloth;

// ═══════════ ریتم عمودی صورت — هم‌تراز خانواده، پلکان جوان ═══════════
// موی بالا ۱۳۳-۱۳۴ | خط رویش (چتری صاف) ۱۸۴-۱۸۶ | ابرو ۲۰۲.۵ | مژه ۲۰۹ | چشم ۲۱۸ | بینی ۲۳۶ | دهان ۲۶۱ | چانه ۲۶۹
export const GEOM = {
  eyes: { cxL: 273, cxR: 327, cy: 218, rx: 13.6, ry: 10.2 },  // درشتِ دخترانه؛ فاصلهٔ مرکز‌ها ۵۴
  brows: { cy: 202.5, w: 24 },
  nose: 236,
  mouth: { cy: 259, w: 33 },   // R3: ۲px بالاتر — خوانش جوان‌تر
};

// ═══════════ فرم صورت — بیضی قلب‌گون جوان (R2: گونه‌ها ۲px باریک‌تر — خوانش سن) ═══════════
export const FACE = [
  [300, 147], [319, 151], [334, 160], [346, 177], [350, 197], [351, 216], [348, 234], [343, 248], [333, 259], [317, 266],
  [300, 269], [283, 266], [267, 259], [257, 248], [252, 234], [249, 216], [250, 197], [254, 177], [266, 160], [281, 151],
];

// ═══════════ خط رویش مو — چتری صاف با دو شکست ظریف (R2: نه کلاه‌خود — مو) ═══════════
export const HAIRLINE = [
  [340, 190], [333, 187], [326, 189], [315, 185], [303, 186], [292, 185], [281, 188], [270, 186], [263, 191],
];

// —— L1: حلقهٔ جمجمهٔ باب — تا خط فک؛ گنبد ۴px بازتر از صورت (R2: تناسب جمجمه)
export function hairBack(idp = '') {
  const mass = [
    [300, 133], [325, 137], [342, 148], [352, 164], [355, 184], [356, 206], [355, 228], [352, 246], [348, 256],
    [300, 262], [252, 256], [248, 246], [245, 228], [244, 206], [245, 184], [248, 164], [258, 148], [275, 137],
  ];
  return G(`${idp}hair-back`, '',
    P(smooth(mass), `url(#${idp}g-hair)`) +
    S(opath(mass.slice(0, 8)), INKH, 2.2) +
    S(opath([mass[10], mass[11], mass[12], mass[13], mass[14], mass[15], mass[16], mass[17], mass[0]]), INKH, 2.2) +
    P(sliver([[248, 218], [246, 238], [250, 252]], 4), '#241B26', 'opacity="0.4"') +
    P(sliver([[352, 218], [354, 238], [350, 252]], 4), '#241B26', 'opacity="0.4"'),
    'data-pivot-px="300 196"');
}

// —— L3: کلاه‌مو + چتری صاف + لکه‌های کناری باب (مسیر بستهٔ واحد — بدون خود-تقاطع) ——
// R2-fix: لکه‌ها به فک می‌چسبند و نوکشان به داخل می‌پیچد (نه سیلاب عمودی)؛
// لبهٔ داخلی ≥۳۴۵ (خط بیرونی چشم تا ۳۴۳.۹) + گنبد ۴px بازتر از صورت
export function hairFront(idp = '', expr = {}) {
  const sway = expr.hairSway || 0;
  const mass = [
    [300, 134], [323, 136], [341, 146], [351, 162], [355, 182], [357, 202], [358, 216], [355, 232], [348, 246],
    [345, 234], [347, 218], [348, 203], [342, 193],
    ...HAIRLINE,
    [252, 193], [252, 205], [253, 220], [255, 235], [252, 247],
    [245, 232], [242, 216], [243, 202], [245, 182], [249, 162], [259, 146], [277, 136],
  ];
  const outerR = mass.slice(0, 9);
  const lockInnerR = [mass[9], mass[10], mass[11], mass[12]];
  // R3-fix: اندیس‌ها با HAIRLINE ۹نقطه‌ای هم‌راستا شد — از انتهای خط رویش تا تاج، بی‌جهش
  const outerL = [mass[22], mass[23], mass[24], mass[25], mass[26], mass[27], mass[28], mass[29], mass[30], mass[31], mass[32], mass[33], mass[0]];
  const detail =
    // R3-fix: تارهای بافت چتری — داخل حجم مو (y≤۱۸۲)، نه روی پیشانی
    S(opath([[272, 176], [284, 172], [296, 170]]), C.hairDeep, 1.2, 'opacity="0.5"') +
    S(opath([[304, 170], [316, 172], [328, 176]]), C.hairDeep, 1.2, 'opacity="0.5"') +
    S(opath([[286, 180], [298, 178], [310, 180]]), C.hairHi, 1.0, 'opacity="0.4"') +
    // تارهای جهت‌دار لکه‌ها — خوانایی پیچش نوک به داخل
    S(opath([[352, 210], [353, 222], [349, 234]]), C.hairHi, 1.2, 'opacity="0.45"') +
    S(opath([[248, 210], [247, 222], [251, 234]]), C.hairHi, 1.2, 'opacity="0.45"') +
    // برق تاج — هم‌قوس گنبد
    P(smooth([[272, 154], [300, 140], [328, 152], [328, 158], [300, 147], [272, 161]]), `url(#${idp}g-shine)`, 'opacity="0.55"') +
    // ریم‌لایت بادمجانی-گرم بال-چپ گنبد — جدایی از نیلی Aizen در صحنه‌های تیره
    S(opath([[268, 158], [284, 145], [302, 140]]), C.hairGlow, 2.6, 'opacity="0.55"');
  return G(`${idp}hair-front`, `rotate(${f(sway)} 300 170)`,
    P(smooth(mass), `url(#${idp}g-hair)`) +
    S(opath(outerR), INKH, 2.2) +
    S(opath(lockInnerR), INKH, 1.8) +
    S(opath(outerL), INKH, 2.2) +
    detail +
    crane(idp, 331, 168, 1, -8),
    'data-pivot-px="300 170"');
}

// ═══════════ گوش — حذف از نمای روبرو (سابقهٔ هانا v2.4) ═══════════
// باب با لکه‌های کناری، گوش را به‌طور طبیعی می‌پوشاند؛ سیلوئت تمیزتر.
// گروه #ears خالی نگه داشته می‌شود تا ساختار Rig با خانواده هم‌نام بماند.
export function ears(idp = '') {
  return G(`${idp}ears`, '', '');
}

// ═══════════ سر — مونتاژ (نمای روبرو) ═══════════
export function headFront(expr = {}, idp = 's-') {
  const e = {
    browDyL: 0, browRotL: 0, browDyR: 0, browRotR: 0,
    eyeOpenL: 1, eyeOpenR: 1, pupilScale: 1, gaze: [0, 0],
    lidTiltL: 0, lidTiltR: 0, squint: 0,
    mouthKind: 'smile', mouthOpen: 1, blush: 0, extras: [],
    hairSway: 0, headRot: 0, mouthAll: false, ...expr,
  };
  const parts = [];
  parts.push(hairBack(idp));
  parts.push(G(`${idp}ears`, '', ears(idp)));
  // سایهٔ چتری روی پیشانی — باند نرم هم‌شکل لبهٔ چتری (تعریف لبه بدون خط؛ R2: قوی‌تر)
  const shTop = HAIRLINE.map(([x, y]) => [x, y + 2]);
  const shBot = HAIRLINE.map(([x, y]) => [x, y + 7]).reverse(); // R4: کمتر — تماس با ابرو قطع
  // کانتور جوهری صورت — سیلوئت پوست قاب‌شده (قاعدهٔ خانواده)
  const FACE_INK = '#AD7B5C';
  parts.push(G(`${idp}face`, '',
    P(smooth(FACE), `url(#${idp}g-face)`) +
    S(smooth(FACE), FACE_INK, 1.6) +
    P(smooth([...shTop, ...shBot]), C.skinSh, 'opacity="0.26"') +
    P(sliver([[254, 212], [251, 232], [258, 248]], 7), C.skinSh, 'opacity="0.26"') +
    P(sliver([[346, 212], [349, 232], [342, 248]], 7), C.skinSh, 'opacity="0.26"')));
  if (e.blush > 0.02) {
    parts.push(G(`${idp}blush`, '',
      P(smoothCircle(258, 242, 11, true), `url(#${idp}g-blush)`) +
      P(smoothCircle(342, 242, 11, true), `url(#${idp}g-blush)`),
      `opacity="${f(Math.min(1, e.blush))}"`));
  }
  parts.push(eyeRig({ cx: GEOM.eyes.cxL, cy: GEOM.eyes.cy, rx: GEOM.eyes.rx, ry: GEOM.eyes.ry, tilt: 2.2, look: e.gaze, open: e.eyeOpenL, pupilScale: e.pupilScale, idp, side: 'l', lidTilt: e.lidTiltL, squint: e.squint }));
  parts.push(eyeRig({ cx: GEOM.eyes.cxR, cy: GEOM.eyes.cy, rx: GEOM.eyes.rx, ry: GEOM.eyes.ry, tilt: -2.2, look: e.gaze, open: e.eyeOpenR, pupilScale: e.pupilScale, idp, side: 'r', lidTilt: e.lidTiltR, squint: e.squint }));
  parts.push(browRig({ cx: GEOM.eyes.cxL + 1, cy: GEOM.brows.cy, w: GEOM.brows.w, flip: 1, dy: e.browDyL, rot: e.browRotL, idp, side: 'l' }));
  parts.push(browRig({ cx: GEOM.eyes.cxR - 1, cy: GEOM.brows.cy, w: GEOM.brows.w, flip: -1, dy: e.browDyR, rot: e.browRotR, idp, side: 'r' }));
  parts.push(G(`${idp}nose`, '', nose(300, GEOM.nose), `data-cy="${f(GEOM.nose)}"`));
  parts.push(mouthRig({ kind: e.mouthKind, open: e.mouthOpen }, { cx: 300, cy: GEOM.mouth.cy, w: GEOM.mouth.w, idp, all: !!e.mouthAll }));
  parts.push(hairFront(idp, e));
  if (e.extras.length) parts.push(extras(e.extras, { idp }));
  return G(`${idp}rig-head`, e.headRot ? `rotate(${f(e.headRot)} 300 332)` : '', parts.join(''), 'data-pivot="50% 92%" data-pivot-px="300 332"');
}

// ═══════════ بدن — گردن باریک + شانه‌های جوان + بالاتنه (نمای روبرو) ═══════════
// نسبت کلیدی: عرض شانه ~۱۴۴px = ۱.۳۶× عرض صورت (۱۰۶px) — دانشجوی جوان در برابر ۱.۵۳× یامادا
export function bodyFront(idp = 's-') {
  const B = [];
  // گردن — R2: ستبرتر (۲۸ بالا / ۳۸ پایین) — خوانش دانشجو نه نوجوان
  B.push(G(`${idp}neck`, '',
    P(smooth([[286, 256], [314, 256], [317, 266], [319, 288], [281, 288], [283, 266]]), C.skin) +
    S(smooth([[286, 256], [283, 266], [281, 288]]), '#AD7B5C', 1.6) +
    S(smooth([[314, 256], [317, 266], [319, 288]]), '#AD7B5C', 1.6) +
    P(smooth([[291, 259], [300, 264], [309, 259], [311, 266], [300, 271], [289, 266]]), C.skinSh, 'opacity="0.28"')));
  // آستین‌های تی‌شرت کرم — «پشت» تنه (قاعدهٔ Union خانواده)
  const arm = (sideX, dir, side) => G(`${idp}rig-arm-${side}`, '',
    P(smooth([
      [sideX + dir * 12, 322], [sideX + dir * 13, 352], [sideX + dir * 11, 380], [sideX + dir * 10, 402],
      [sideX - dir * 10, 402], [sideX - dir * 9, 376], [sideX - dir * 12, 344], [sideX - dir * 11, 324],
    ]), C.tee) +
    S(smooth([
      [sideX - dir * 11, 324], [sideX - dir * 12, 344], [sideX - dir * 9, 376], [sideX - dir * 10, 402],
    ]), INKC, 2.0) +
    // سرآستین + راه‌های مچ — اکوی نیلی Aizen روی آستین
    P(smooth([[sideX - dir * 10, 384], [sideX + dir * 11, 384], [sideX + dir * 10.5, 398], [sideX - dir * 9.5, 398]]), C.teeSh, 'opacity="0.9"') +
    S(opath([[sideX - dir * 10, 384], [sideX + dir * 11, 384]]), INKC, 1.5, 'opacity="0.6"') +
    P(smooth([[sideX - dir * 9.5, 388], [sideX + dir * 10.5, 388], [sideX + dir * 10, 393], [sideX - dir * 9, 393]]), C.stripe, 'opacity="0.7"') +
    P(sliver([[sideX - dir * 6, 340], [sideX - dir * 7, 372], [sideX - dir * 6, 398]], 5), C.teeSh, 'opacity="0.35"'),
    `data-pivot="50% 6%" data-pivot-px="${f(sideX)} 328"`);
  B.push(arm(240, 1, 'r'));
  B.push(arm(360, -1, 'l'));

  // تی‌شرت کرم راه‌راه — بدنهٔ اصلی (بعد از آستین‌ها: ریشهٔ آستین زیر کتف پنهان)
  const tee = [[272, 294], [300, 290], [328, 294], [350, 306], [358, 330], [362, 358], [364, 384], [364, 402], [236, 402], [236, 384], [238, 358], [242, 330], [250, 306]];
  B.push(G(`${idp}rig-chest`, '',
    P(smooth(tee), C.tee) +
    S(smooth(tee), INKC, 2.2) +
    // یقهٔ گرد + لبهٔ دوم
    S(opath([[284, 292], [300, 302], [316, 292]]), INKC, 1.8) +
    S(opath([[287, 295], [300, 303.5], [313, 295]]), C.teeSh, 1.2, 'opacity="0.6"') +
    // راه تی‌شرت — دو نوار باریک برتونی بین بندها (R4: خوانا به‌عنوان بافت پارچه نه خط)
    P(smooth([[280, 309], [320, 309], [320, 312.5], [280, 312.5]]), C.stripe, 'opacity="0.55"') +
    P(smooth([[280, 316], [320, 316], [320, 319.5], [280, 319.5]]), C.stripe, 'opacity="0.5"') +
    // سایه‌های نرم کناری
    P(sliver([[244, 340], [240, 380], [243, 402]], 8), C.teeSh, 'opacity="0.32"') +
    P(sliver([[356, 340], [360, 380], [357, 402]], 8), C.teeSh, 'opacity="0.42"'),
    'data-pivot-px="300 338"'));

  // ═══ سالوپت زیتونی — باریک (R2 VLM: جای «پیش‌بند» مال یامادا) ═══
  // بندها از شانه با اتصال بصری واضح به گوشه‌های bib + دکمهٔ سرخ
  B.push(G(`${idp}salopette`, '',
    // بند راستِ بیننده — کواد تمیز از شانه تا زیر لبهٔ bib (پایینش زیر bib پنهان)
    P(smooth([[269, 296], [281, 294], [291, 326], [278, 331], [266, 302]]), C.salopette) +
    S(opath([[269, 296], [274, 308], [280, 320], [278, 331]]), INKC, 1.8) +
    S(opath([[281, 294], [287, 308], [291, 326]]), INKC, 1.8) +
    // بند چپِ بیننده
    P(smooth([[331, 296], [319, 294], [309, 326], [322, 331], [334, 302]]), C.salopette) +
    S(opath([[331, 296], [326, 308], [320, 320], [322, 331]]), INKC, 1.8) +
    S(opath([[319, 294], [313, 308], [309, 326]]), INKC, 1.8) +
    // دکمه‌های اتصال — سرخ (اکوی سرخ گروه روی لباس)؛ روی محل اتصال بند به bib
    P(smoothCircle(285.5, 328, 2.6), C.red) + S(smoothCircle(285.5, 328, 2.6), C.redDeep, 0.8) +
    P(smoothCircle(314.5, 328, 2.6), C.red) + S(smoothCircle(314.5, 328, 2.6), C.redDeep, 0.8) +
    // بدنهٔ اصلی + سینه‌بند (bib) — باریک: ۲۸۲-۳۱۸
    P(smooth([[256, 330], [300, 326], [344, 330], [352, 344], [356, 372], [358, 402], [242, 402], [244, 372], [248, 344]]), C.salopette) +
    S(smooth([[256, 330], [300, 326], [344, 330], [352, 344], [356, 372], [358, 402]]), INKC, 2.2) +
    S(smooth([[358, 402], [242, 402], [244, 372]]), INKC, 2.0, 'opacity="0.85"') +
    // لبهٔ بالای bib — دوختِ هم‌مرکز
    S(opath([[266, 334], [300, 331], [334, 334]]), C.salopetteDeep, 1.5, 'opacity="0.7"') +
    // جیب سینه — هم‌مرکز روی bib + دوخت داخلی
    P(smooth([[282, 350], [300, 348], [318, 350], [319, 374], [300, 377], [281, 374]]), C.salopetteSh) +
    S(smooth([[282, 350], [300, 348], [318, 350], [319, 374], [300, 377], [281, 374]]), INKC, 1.5) +
    S(opath([[282, 350], [300, 348], [318, 350]]), C.salopetteDeep, 1.4, 'opacity="0.8"') +
    S(opath([[285, 354], [300, 352.5], [315, 354]]), C.salopetteDeep, 1.0, 'opacity="0.5"') +
    // سایه‌های نرم کناری
    P(sliver([[250, 344], [246, 380], [249, 402]], 7), C.salopetteDeep, 'opacity="0.45"') +
    P(sliver([[350, 344], [354, 380], [351, 402]], 7), C.salopetteDeep, 'opacity="0.5"')));
  // R2-fix: خطوط شیب گردن→شانه و چین‌های آزاد پایین حذف شدند — سیلوئت تمیز

  return G(`${idp}rig-torso`, '', B.join(''), 'data-pivot="50% 96%" data-pivot-px="300 500"');
}

// ═══════════ مونتاژ کامل — نیم‌تنه ═══════════
export function characterFront(expr = {}, { idp = 's-', rig = true } = {}) {
  return G(`${idp}rig-root`, '', bodyFront(idp) + headFront(expr, idp));
}
