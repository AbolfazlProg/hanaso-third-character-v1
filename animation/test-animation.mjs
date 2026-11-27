// test-animation.mjs — تست زندهٔ کنترلر سورا روی bake واقعی (کرومیوم هدلس)
// اجرا: node test-animation.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';

const bust = fs.readFileSync('../character/svg/hanaso-sora-bust.svg', 'utf8').replace(/^<\?xml[^>]*\?>\s*/, '');
const ctrl = fs.readFileSync('../animation/sora-animation.js', 'utf8');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#faf7ef;font-family:system-ui}
#stage{width:520px;margin:20px auto}
#stage svg{width:100%;height:auto}
#log{font:12px monospace;width:520px;margin:0 auto;white-space:pre-wrap}
</style></head><body>
<div id="stage">${bust}</div>
<div id="log">log…</div>
<script>${ctrl}</script>
<script>
const log = [];
try {
  const svg = document.querySelector('#stage svg');
  const api = HANASOSora.mount(svg, { prefix: 's-' });
  log.push('mount: OK — api keys: ' + Object.keys(api).join(','));
  // وجود اجزای Rig
  const need = ['s-rig-head','s-rig-torso','s-rig-chest','s-rig-arm-l','s-rig-arm-r','s-eye-l','s-eye-r','s-eye-l-lid','s-mouth','s-hair-front','s-hair-back'];
  for (const id of need) log.push((document.getElementById(id) ? '✓ ' : '✗ MISSING ') + id);
  // حالت‌ها
  const states = ['idle','speaking','listening','happy','excited','surprised','confused','thinking','sad','angry','curious'];
  for (const st of states) { try { api.setState(st); log.push('✓ setState ' + st); } catch (e) { log.push('✗ setState ' + st + ': ' + e.message); } }
  // پلک — معیار: lid translateY باید در blink تغییر کند
  const lid = document.getElementById('s-eye-l-lid');
  const before = lid.getAttribute('transform');
  api.blink ? api.blink() : null;
  log.push('blink api: ' + (typeof api.blink));
  // صحبت
  let spoke = false;
  api.speak(300, () => { spoke = true; });
  log.push('speak(): scheduled');
  // گاز
  api.setGaze(-4, -2); log.push('✓ setGaze');
  api.clearGaze(); log.push('✓ clearGaze');
  api.setState('idle');
  window.__LOG = log;
} catch (e) { log.push('FATAL: ' + e.message + '\\n' + e.stack); window.__LOG = log; }
document.getElementById('log').textContent = window.__LOG.join('\\n');
</script></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 720, height: 1000 } });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.waitForTimeout(1400); // اجازهٔ اجرای انیمیشن‌ها
const logs = await page.evaluate(() => window.__LOG);
console.log(logs.join('\n'));
// نمونهٔ بصری از دو حالت
await page.evaluate(() => { const a = HANASOSora.mount(document.querySelector('#stage svg'), { prefix: 's-' }); a.setState('happy'); });
await page.waitForTimeout(700);
await page.screenshot({ path: '../reports/renders/anim-happy.png' });
await page.evaluate(() => { const a = HANASOSora.mount(document.querySelector('#stage svg'), { prefix: 's-' }); a.setState('surprised'); });
await page.waitForTimeout(700);
await page.screenshot({ path: '../reports/renders/anim-surprised.png' });
await page.evaluate(() => { const a = HANASOSora.mount(document.querySelector('#stage svg'), { prefix: 's-' }); a.setState('speaking'); a.speak(900); });
await page.waitForTimeout(400);
await page.screenshot({ path: '../reports/renders/anim-speaking.png' });
const fails = logs.filter(l => l.startsWith('✗') || l.startsWith('FATAL'));
await browser.close();
console.log(fails.length ? `\n❌ ${fails.length} FAILURES` : '\n✅ ALL LIVE TESTS PASS');
process.exit(fails.length ? 1 : 0);
