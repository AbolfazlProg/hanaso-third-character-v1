// build.mjs — تولید همهٔ خروجی‌های «سورا» از منبع واحد
// اجرا: node build.mjs
import fs from 'node:fs';
import { svgDoc } from './core.mjs';
import { headDefs } from './sora-head.mjs';
import { characterFront } from './sora-body.mjs';

const OUT = new URL('../svg/', import.meta.url);
const EXP_OUT = new URL('../expressions/', import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(EXP_OUT, { recursive: true });

// حالت خنثی (master)
const NEUTRAL = {
  browDyL: 0, browRotL: 0, browDyR: 0, browRotR: 0,
  eyeOpenL: 1, eyeOpenR: 1, pupilScale: 1, gaze: [0, 0],
  mouthKind: 'smile', mouthOpen: 1, blush: 0.08, extras: [],
};

const MASTER = { ...NEUTRAL, mouthAll: true };

const views = {
  bust: { vb: '150 55 300 345' },   // قاب استاندارد نیم‌تنه — هم‌تراز هانا/یامادا
  face: { vb: '185 130 230 200' },  // بزرگ‌نمایی صورت
};

// ═══════════ ۱۳ حالت چهره — همان نام‌ها و ساختار سیستم خانواده ═══════════
// زبان احساسی «دانشجوی شاد»: دامنه‌ها گشوده‌تر از یامادا؛ عصبانیت = قُلقُلیِ گونه‌پف‌کرده نه اخمِ سخت
const EXPRESSIONS = {
  neutral:      { mouthKind: 'smile', blush: 0.07 },
  happy:        { browDyL: -1.5, browRotL: 2, browDyR: -1.5, browRotR: -2, eyeOpenL: 0.82, eyeOpenR: 0.82, lidTiltL: 1.5, lidTiltR: -1.5, squint: 0.6, pupilScale: 1.02, gaze: [0, -0.4], mouthKind: 'smile-big', blush: 0.22 },
  excited:      { browDyL: -4.5, browRotL: 5, browDyR: -4.5, browRotR: -5, eyeOpenL: 1.15, eyeOpenR: 1.15, lidTiltL: 2, lidTiltR: -2, squint: 0.12, pupilScale: 1.14, gaze: [0, -1], mouthKind: 'smile-open', mouthOpen: 1.15, blush: 0.32 },
  curious:      { browDyL: -4.5, browRotL: -11, browDyR: 2, browRotR: 3, eyeOpenL: 1.15, eyeOpenR: 0.95, lidTiltL: 2, pupilScale: 1.1, gaze: [3.5, -1.8], mouthKind: 'o-small', blush: 0.1, headRot: -5 },
  surprised:    { browDyL: -4, browDyR: -4, eyeOpenL: 1.2, eyeOpenR: 1.2, pupilScale: 1.12, mouthKind: 'o-big', blush: 0.14, extras: ['surprise-lines'] },
  confused:     { browDyL: 2.5, browRotL: 8, browDyR: -4, browRotR: -5, eyeOpenL: 0.88, eyeOpenR: 0.92, lidTiltL: -1.5, lidTiltR: 1, pupilScale: 0.98, gaze: [-2.5, 0.6], mouthKind: 'squiggle', blush: 0.08, headRot: -3, extras: ['question-mark'] },
  thinking:     { browDyL: -2.5, browRotL: -5, browDyR: 1, browRotR: 3, eyeOpenL: 0.78, eyeOpenR: 0.85, lidTiltR: 1.5, pupilScale: 0.9, gaze: [2.5, -1.8], mouthKind: 'line-pressed', blush: 0.07, extras: ['thought-bubble'], headRot: 4 },
  sad:          { browDyL: 2, browRotL: -13, browDyR: 2, browRotR: 13, eyeOpenL: 0.6, eyeOpenR: 0.6, lidTiltL: -5, lidTiltR: 5, pupilScale: 1.08, gaze: [0, 2], mouthKind: 'frown', blush: 0.12, headRot: -4 },
  disappointed: { browDyL: 4.5, browRotL: -5, browDyR: 4.5, browRotR: 5, eyeOpenL: 0.45, eyeOpenR: 0.45, lidTiltL: -1, lidTiltR: 1, pupilScale: 0.94, gaze: [0, 5.5], mouthKind: 'frown-flat', blush: 0.08, headRot: 4 },
  embarrassed:  { browDyL: -0.5, browRotL: 2, browDyR: -0.5, browRotR: -2, eyeOpenL: 0.55, eyeOpenR: 0.55, lidTiltL: -1.5, lidTiltR: 1.5, squint: 0.45, pupilScale: 1.0, gaze: [0, 1.5], mouthKind: 'line-pressed', blush: 0.8, extras: ['sweat-drop'] },
  angry:        { browDyL: 4, browRotL: 14, browDyR: 4, browRotR: -14, eyeOpenL: 0.7, eyeOpenR: 0.7, lidTiltL: 2.5, lidTiltR: -2.5, squint: 0.25, pupilScale: 0.86, gaze: [0, 0.8], mouthKind: 'frown', blush: 0.5, headRot: -1 },
  listening:    { browDyL: -2, browDyR: -2, eyeOpenL: 1.02, eyeOpenR: 1.02, lidTiltL: 1, lidTiltR: -1, squint: 0.2, pupilScale: 1.0, gaze: [3, 0.6], mouthKind: 'smile', blush: 0.1, headRot: -4, extras: ['listening-note'] },
  speaking:     { browDyL: -0.5, browRotL: 2, browDyR: 0.5, browRotR: -1, eyeOpenL: 0.9, eyeOpenR: 0.72, squint: 0.12, gaze: [1.2, 0], mouthKind: 'smile-open', mouthOpen: 0.9, blush: 0.12 },
};

for (const [name, params] of Object.entries(EXPRESSIONS)) {
  const expr = { ...NEUTRAL, ...params };
  const doc = svgDoc('185 130 230 200', characterFront(expr), {
    title: `HANASO — سورا — حالت ${name}`,
    desc: 'شخصیت سوم HANASO — دانشجوی چینی — Expression Sheet',
    defs: headDefs('s-'),
  });
  fs.writeFileSync(new URL(`../expressions/hanaso-sora-exp-${name}.svg`, import.meta.url), doc);
  console.log(`✓ exp-${name}`);
}

for (const [view, { vb }] of Object.entries(views)) {
  const doc = svgDoc(vb, characterFront(view === 'bust' ? MASTER : NEUTRAL), {
    title: `HANASO — سورا — ${view === 'bust' ? 'نیم‌تنه' : 'صورت'}`,
    desc: 'شخصیت سوم HANASO — سورا، دانشجوی چینیِ شاد — همراه مکالمهٔ آموزش زبان ژاپنی',
    defs: headDefs('s-'),
  });
  fs.writeFileSync(new URL(`../svg/hanaso-sora-${view}.svg`, import.meta.url), doc);
  console.log(`✓ hanaso-sora-${view}.svg`);
}
