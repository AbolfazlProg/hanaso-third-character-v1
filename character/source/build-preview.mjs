// build-preview.mjs — ساخت پیش‌نمایش مستقل preview/index.html (بدون اینترنت)
// اجرا: node build-preview.mjs  (از پوشهٔ character/source)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

function inlineSvg(p, { stripDefs = false } = {}) {
  let s = read(p).replace(/^<\?xml[^>]*\?>\s*/, '').replace(/^<svg/, '<svg style="width:100%;height:auto;display:block"');
  if (stripDefs) s = s.replace(/<defs>[\s\S]*?<\/defs>/, '');
  return s;
}
const strip = p => inlineSvg(p, { stripDefs: true })
  .replace(/<title[\s\S]*?<\/title>/, '').replace(/<desc[\s\S]*?<\/desc>/, '');

const bustFull = read('character/svg/hanaso-sora-bust.svg'); // شامل همهٔ دهان‌ها (MASTER)
const bust = bustFull.replace(/^<\?xml[^>]*\?>\s*/, '');
const face = strip('character/svg/hanaso-sora-face.svg');
const avatar = strip('character/svg/hanaso-sora-avatar.svg');
const sheet = strip('character/svg/hanaso-sora-character-sheet.svg');
const duoPaper = strip('character/svg/group-duo-paper.svg');
const duoIndigo = strip('character/svg/group-duo-indigo.svg');
const trioPaper = strip('character/svg/group-trio-paper.svg');
const trioIndigo = strip('character/svg/group-trio-indigo.svg');
const concepts = strip('concepts/svg/concepts-comparison.svg');
const ctrl = read('animation/sora-animation.js');

const EXPS = ['neutral','happy','excited','curious','surprised','confused','thinking','sad','disappointed','embarrassed','angry','listening','speaking'];
const expCells = EXPS.map(n => `<figure class="exp">${strip(`character/expressions/hanaso-sora-exp-${n}.svg`)}<figcaption>${n}</figcaption></figure>`).join('\n');

const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>HANASO — سورا (ソラ) — شخصیت سوم — پیش‌نمایش</title>
<style>
:root{--paper:#faf7ef;--ink:#173049;--mut:#5a5347;--olive:#5a6b3a;--line:#d8d0c0}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:system-ui,-apple-system,"Vazirmatn",sans-serif}
header{padding:26px 20px 10px;text-align:center}
header h1{margin:0;font-size:26px;font-weight:900}
header p{margin:6px 0 0;color:var(--mut);font-size:13px}
nav{position:sticky;top:0;background:var(--paper);border-bottom:2px solid var(--ink);z-index:9;display:flex;gap:4px;justify-content:center;flex-wrap:wrap;padding:8px}
nav button{border:2px solid var(--ink);background:#fff;color:var(--ink);font:600 13px system-ui;padding:6px 14px;border-radius:8px;cursor:pointer}
nav button.on{background:var(--ink);color:#fff}
section{display:none;max-width:1060px;margin:0 auto;padding:22px 18px 60px}
section.on{display:block}
h2{font-size:19px;border-inline-start:6px solid var(--olive);padding-inline-start:10px}
.hint{color:var(--mut);font-size:13px;margin:4px 0 14px}
.card{background:#fff;border:2px solid var(--ink);border-radius:14px;padding:14px;box-shadow:4px 4px 0 rgba(23,48,73,.15)}
.grid{display:grid;gap:14px}
.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:1fr 1fr 1fr}
@media(max-width:760px){.g2,.g3{grid-template-columns:1fr}}
.controls{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}
.controls button{border:1.5px solid var(--olive);color:var(--olive);background:#fff;font:600 12px system-ui;padding:5px 11px;border-radius:8px;cursor:pointer}
.controls button.on{background:var(--olive);color:#fff}
.exp{margin:0;background:#fff;border:1.5px solid var(--line);border-radius:10px;overflow:hidden}
.exp figcaption{font:600 12px system-ui;color:var(--mut);text-align:center;padding:4px}
.dark{background:#12253a}
.tag{display:inline-block;background:var(--olive);color:#fff;font:700 11px system-ui;border-radius:6px;padding:2px 8px;margin-inline-start:6px}
footer{text-align:center;color:var(--mut);font-size:12px;padding:20px}
#stageLive{max-width:480px;margin:0 auto}
.sizerow{display:flex;gap:18px;align-items:flex-end;justify-content:center;flex-wrap:wrap}
.sizebox{background:#fff;border:1.5px solid var(--line);border-radius:10px;padding:8px;text-align:center}
.sizebox .cap{font:600 11px system-ui;color:var(--mut)}
.swatch{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}
.sw{width:88px;text-align:center;font:600 11px system-ui;color:var(--mut)}
.sw i{display:block;height:44px;border-radius:8px;border:1.5px solid var(--line)}
</style>
</head>
<body>
<header>
<h1>HANASO — سورا (ソラ) — شخصیت سوم</h1>
<p>دانشجوی چینیِ شاد و هم‌سن مخاطب · باب مشکی-بادمجانی + چتری صاف + درنای اوریگامی سرخ + سالوپت زیتونی · companion-2 · speaker-3 (#5a6b3a)</p>
</header>
<nav id="nav">
<button data-s="live" class="on">انیمیشن زنده</button>
<button data-s="exp">۱۳ حالت</button>
<button data-s="family">کنار مرجع و گروه</button>
<button data-s="concept">کانسپت‌ها</button>
<button data-s="size">اندازه و پس‌زمینه</button>
<button data-s="sheet">شیت کامل</button>
</nav>

<section id="s-live" class="on">
<h2>انیمیشن زنده <span class="tag">کنترلر sora-animation.js</span></h2>
<p class="hint">کنترلر واقعی روی خروجی bake شده اجرا می‌شود — پلک، تنفس، صحبت (تعویض دهان)، گاز و ۱۱ حالت زنده.</p>
<div class="card"><div id="stageLive">${bust}</div>
<div class="controls" id="stateBtns">
${['idle','happy','excited','surprised','curious','confused','thinking','sad','angry','listening','speaking'].map(s=>`<button data-st="${s}">${s}</button>`).join('')}
</div>
<div class="controls">
<button id="btnSpeak">▶ صحبت (۲ ثانیه)</button>
<button id="btnGazeL">نگاه ←</button><button id="btnGazeR">نگاه →</button><button id="btnGazeC">نگاه مرکز</button>
<button id="btnPause">توقف</button><button id="btnResume">ادامه</button>
</div>
</div>
</section>

<section id="s-exp">
<h2>۱۳ حالت چهره <span class="tag">هم‌نام سیستم خانواده</span></h2>
<p class="hint">نگاشت ADR-018: neutral·happy·surprised·apologetic→disappointed·thinking·sad·confident→happy</p>
<div class="grid g3">${expCells}</div>
</section>

<section id="s-family">
<h2>کنار مرجع (یامادا) و گروه</h2>
<p class="hint">سبک هنری این تسک بر شخصیت دوم (یامادا — مرجع مالک) بسته شد؛ سه اکوی سرخ گروه: پاپیون هانا · نوار یامادا · درنای سورا.</p>
<div class="grid g2">
<div class="card">${duoPaper}</div>
<div class="card dark">${duoIndigo}</div>
</div>
<h2 style="margin-top:26px">تریو — گروه کامل فعلی</h2>
<div class="grid g2">
<div class="card">${trioPaper}</div>
<div class="card dark">${trioIndigo}</div>
</div>
</section>

<section id="s-concept">
<h2>سه کانسپت + انتخاب</h2>
<p class="hint">دور دوم VLM با دیدن گروه واقعی: کانسپت A برنده — «تنها سیلوئت باقی‌ماندهٔ گروه» + «قوی‌ترین سیگنال ضد-بزرگسال» + منطق پالت.</p>
<div class="card">${concepts}</div>
</section>

<section id="s-size">
<h2>خوانایی اندازه و پس‌زمینه</h2>
<p class="hint">آواتار ساده‌شده در ۴۸px باید «دانشجوی شادِ هم‌سن» را بخواند: باب + چتری + درنای سرخ + بند سالوپت.</p>
<div class="card"><div class="sizerow">
<div class="sizebox"><div style="width:180px">${avatar}</div><div class="cap">180px</div></div>
<div class="sizebox"><div style="width:96px">${avatar}</div><div class="cap">96px</div></div>
<div class="sizebox"><div style="width:48px">${avatar}</div><div class="cap">48px</div></div>
</div></div>
<h2 style="margin-top:22px">پس‌زمینه‌ها</h2>
<div class="card">
<div class="grid g3">
<div><div class="dark" style="border-radius:10px;padding:8px">${avatar}</div><div class="cap" style="font:600 11px system-ui;color:var(--mut);text-align:center;margin-top:4px">نیلی Aizen</div></div>
<div><div style="background:#fff;border:1.5px solid var(--line);border-radius:10px;padding:8px">${avatar}</div><div class="cap" style="font:600 11px system-ui;color:var(--mut);text-align:center;margin-top:4px">کاغذ</div></div>
<div><div style="background:#5a6b3a;border-radius:10px;padding:8px">${avatar}</div><div class="cap" style="font:600 11px system-ui;color:var(--mut);text-align:center;margin-top:4px">کارت گوینده speaker-3</div></div>
</div></div>
<h2 style="margin-top:22px">پالت</h2>
<div class="card"><div class="swatch">
<div class="sw"><i style="background:#3B2F3F"></i>مو #3B2F3F</div>
<div class="sw"><i style="background:#6C7C4C"></i>عنبیه #6C7C4C</div>
<div class="sw"><i style="background:#F5D3B4"></i>پوست #F5D3B4</div>
<div class="sw"><i style="background:#FCF8EF"></i>تی‌شرت #FCF8EF</div>
<div class="sw"><i style="background:#33415F"></i>راه #33415F</div>
<div class="sw"><i style="background:#5E6B3D"></i>سالوپت #5E6B3D</div>
<div class="sw"><i style="background:#BE4A33"></i>درنا #BE4A33</div>
<div class="sw"><i style="background:#A85847"></i>دهان #A85847</div>
</div></div>
</section>

<section id="s-sheet">
<h2>Character Sheet</h2>
<div class="card">${sheet}</div>
<h2 style="margin-top:22px">بزرگ‌نمایی صورت</h2>
<div class="card">${face}</div>
</section>

<footer>HANASO — شخصیت سوم «سورا» v1.0 · TASK-CHAR-03 · تولید ۱۰۰٪ Code-Based (کیت SVG تک‌منبع) · پیش‌نمایش کاملاً مستقل</footer>

<script>${ctrl}</script>
<script>
// تب‌ها
const nav = document.getElementById('nav');
nav.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  nav.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === 's-' + b.dataset.s));
});
// انیمیشن زنده
const stage = document.querySelector('#stageLive svg');
const api = HANASOSora.mount(stage, { prefix: 's-' });
const btns = document.getElementById('stateBtns');
btns.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  btns.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  api.setState(b.dataset.st);
});
btns.querySelector('button').classList.add('on');
document.getElementById('btnSpeak').onclick = () => api.speak(2000);
document.getElementById('btnGazeL').onclick = () => api.setGaze(-5, -1);
document.getElementById('btnGazeR').onclick = () => api.setGaze(5, -1);
document.getElementById('btnGazeC').onclick = () => api.clearGaze();
document.getElementById('btnPause').onclick = () => api.pause();
document.getElementById('btnResume').onclick = () => api.resume();
</script>
</body></html>`;

fs.mkdirSync(path.join(ROOT, 'preview'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'preview/index.html'), html);
console.log('✓ preview/index.html (' + (html.length / 1024).toFixed(0) + ' KB)');
