// gen-group.mjs — ترکیب گروهی: سورا کنار مرجع (یامادا) + تریو با هانا
// اجرا: node gen-group.mjs
// هانا و یامادا فقط embed می‌شوند (فایل‌هایشان دست‌نخورده) — مسیرها با env قابل تغییر
import fs from 'node:fs';
import { svgDoc, G } from './core.mjs';
import { headDefs } from './sora-head.mjs';
import { characterFront } from './sora-body.mjs';

const HANA_PATH = process.env.HANA_BUST ?? '/home/z/my-project/work/hanaso-main-char/design-lab/characters/main-character-code-v1/character/svg/hanaso-hana-bust.svg';
const YAMADA_PATH = process.env.YAMADA_BUST ?? '/home/z/my-project/work/hanaso-second-character-v1/character/svg/hanaso-yamada-bust.svg';

// — استخراج body/defs از SVG پختهٔ موجود (بدون هیچ تغییری در فایل‌ها)
function extractSvgBody(src) {
  let rest = src.replace(/<\/svg>\s*$/, '').replace(/^<\?xml[^>]*\?>\s*/, '').replace(/^<svg[^>]*>/, '');
  const defsM = rest.match(/<defs>[\s\S]*?<\/defs>/);
  const defs = defsM ? defsM[0] : '';
  rest = rest.replace(/<title[\s\S]*?<\/title>/, '').replace(/<desc[\s\S]*?<\/desc>/, '').replace(/<defs>[\s\S]*?<\/defs>/, '');
  return { defs, body: rest.trim() };
}
const hana = extractSvgBody(fs.readFileSync(HANA_PATH, 'utf8'));
const yamada = extractSvgBody(fs.readFileSync(YAMADA_PATH, 'utf8'));

const SORA = characterFront({
  browDyL: -1.5, browRotL: 2, browDyR: -1.5, browRotR: -2,
  eyeOpenL: 0.82, eyeOpenR: 0.82, squint: 0.55, pupilScale: 1.02, gaze: [1.2, -0.4],
  mouthKind: 'smile-big', mouthOpen: 1, blush: 0.15, extras: [], mouthAll: false,
});

const W = 980, H = 620;
const paper = `<rect width="${W}" height="${H}" fill="#faf7ef"/>`;
const indigo = `<rect width="${W}" height="${H}" fill="#12253a"/>`;
const frame = (stroke) => `<rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="${stroke}" stroke-width="2.5"/>`;
const labelFa = (x, y, t, fill) => `<text x="${x}" y="${y}" font-family="system-ui, sans-serif" font-size="20" font-weight="800" fill="${fill}" text-anchor="middle" direction="rtl">${t}</text>`;
const labelSm = (x, y, t, fill) => `<text x="${x}" y="${y}" font-family="system-ui, sans-serif" font-size="13" font-weight="400" fill="${fill}" text-anchor="middle" direction="rtl">${t}</text>`;

// ═══ دوئو: سورا + یامادا (مرجع سبک) روی کاغذ Aizen ═══
const duoPaper = svgDoc(`0 0 ${W} ${H}`, `
${paper}${frame('#173049')}
${labelFa(W / 2, 52, 'سورا + یامادا (مرجع سبک) — هم‌مقیاس، یک دنیای تصویری', '#173049')}
${G('', 'translate(60 70) scale(0.92)', yamada.body)}
${G('', 'translate(480 70) scale(0.92)', SORA)}
${labelFa(230, 600, 'یامادا — استاد کافه', '#173049')}
${labelFa(650, 600, 'سورا — دانشجوی چینی', '#173049')}
`, { title: 'HANASO — سورا کنار مرجع — کاغذ Aizen', desc: 'شخصیت سوم کنار شخصیت دوم (مرجع)', defs: yamada.defs + headDefs('s-') });

// ═══ دوئو روی نیلی — صحنهٔ مکالمهٔ شب‌کافه ═══
const duoIndigo = svgDoc(`0 0 ${W} ${H}`, `
${indigo}${frame('#c9d8e4')}
${labelFa(W / 2, 52, 'صحنهٔ مکالمه — پس‌زمینهٔ نیلی Aizen', '#c9d8e4')}
${G('', 'translate(60 70) scale(0.92)', yamada.body)}
${G('', 'translate(480 70) scale(0.92)', SORA)}
${labelFa(230, 600, 'یامادا', '#c9d8e4')}
${labelFa(650, 600, 'سورا', '#c9d8e4')}
`, { title: 'HANASO — سورا کنار مرجع — نیلی Aizen', desc: 'خوانایی روی صحنهٔ تیره', defs: yamada.defs + headDefs('s-') });

fs.writeFileSync(new URL('../svg/group-duo-paper.svg', import.meta.url), duoPaper);
console.log('✓ group-duo-paper.svg (سورا + یامادا — مرجع)');
fs.writeFileSync(new URL('../svg/group-duo-indigo.svg', import.meta.url), duoIndigo);
console.log('✓ group-duo-indigo.svg');

// ═══ تریو: هانا + یامادا + سورا — گروه کامل فعلی روی کاغذ ═══
const W3 = 1340, H3 = 640;
const trio = svgDoc(`0 0 ${W3} ${H3}`, `
<rect width="${W3}" height="${H3}" fill="#faf7ef"/>
<rect x="14" y="14" width="${W3 - 28}" height="${H3 - 28}" fill="none" stroke="#173049" stroke-width="2.5"/>
${labelFa(W3 / 2, 52, 'هانا + یامادا + سورا — سه شخصیت، یک خانواده', '#173049')}
${G('', 'translate(60 70) scale(0.9)', hana.body)}
${G('', 'translate(470 70) scale(0.9)', yamada.body)}
${G('', 'translate(880 70) scale(0.9)', SORA)}
${labelFa(210, 612, 'هانا — شخصیت مرکزی', '#173049')}
${labelFa(620, 612, 'یامادا — استاد کافه', '#173049')}
${labelFa(1030, 612, 'سورا — دانشجوی چینی', '#173049')}
${labelSm(W3 / 2, 634, 'سه عنبیه: کهربایی · سرمه‌ای · خزه‌ای — سه اسیدیتی: سیج · اسپرسو · زیتونی — یک اکوی سرخ: پاپیون · نوار · درنا', '#5a5347')}
`, { title: 'HANASO — تریو — کاغذ Aizen', desc: 'سه شخصیت هم‌خانواده', defs: hana.defs + yamada.defs + headDefs('s-') });
fs.writeFileSync(new URL('../svg/group-trio-paper.svg', import.meta.url), trio);
console.log('✓ group-trio-paper.svg (هانا + یامادا + سورا)');

// ═══ تریو روی نیلی ═══
const trioIndigo = svgDoc(`0 0 ${W3} ${H3}`, `
<rect width="${W3}" height="${H3}" fill="#12253a"/>
<rect x="14" y="14" width="${W3 - 28}" height="${H3 - 28}" fill="none" stroke="#c9d8e4" stroke-width="2.5"/>
${labelFa(W3 / 2, 52, 'صحنهٔ گروهی — نیلی Aizen', '#c9d8e4')}
${G('', 'translate(60 70) scale(0.9)', hana.body)}
${G('', 'translate(470 70) scale(0.9)', yamada.body)}
${G('', 'translate(880 70) scale(0.9)', SORA)}
${labelFa(210, 612, 'هانا', '#c9d8e4')}
${labelFa(620, 612, 'یامادا', '#c9d8e4')}
${labelFa(1030, 612, 'سورا', '#c9d8e4')}
`, { title: 'HANASO — تریو — نیلی Aizen', desc: 'خوانایی گروه روی صحنهٔ تیره', defs: hana.defs + yamada.defs + headDefs('s-') });
fs.writeFileSync(new URL('../svg/group-trio-indigo.svg', import.meta.url), trioIndigo);
console.log('✓ group-trio-indigo.svg');
