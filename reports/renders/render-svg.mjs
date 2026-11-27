// render-svg.mjs — رندر SVG به PNG با کرومیوم هدلس (Playwright)
// اجرا: node render-svg.mjs <input.svg> <output.png> [widthPx]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , input, output, widthArg] = process.argv;
if (!input || !output) { console.error('usage: node render-svg.mjs <in.svg> <out.png> [width]'); process.exit(1); }
const width = parseInt(widthArg || '900', 10);

const svg = fs.readFileSync(input, 'utf8').replace(/(<svg[^>]*?)\s+width="\d+"\s+height="\d+"/, '$1');
const m = svg.match(/viewBox="([^"]+)"/);
const vb = m[1].split(/\s+/).map(Number);
const [x, y, w, h] = vb;
const height = Math.round((width * h) / w);
const bg = /data-bg="dark"/.test(svg) ? '#12253a' : '#ffffff';

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;padding:0;background:${bg};overflow:hidden}
#wrap{width:${width}px;height:${height}px;display:block}
</style></head><body><div id="wrap">${svg.replace(/^<\?xml[^>]*\?>\s*/, '')}</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
await page.setContent(html, { waitUntil: 'networkidle' });
fs.mkdirSync(path.dirname(output), { recursive: true });
await page.locator('#wrap').screenshot({ path: output });
await browser.close();
console.log(`✓ ${output} (${width}x${height} @2x)`);
