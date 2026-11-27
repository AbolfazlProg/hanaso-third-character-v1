// gen-manifest.mjs — ساخت manifest.json (رجیستری دارایی) با md5
// اجرا: node gen-manifest.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const md5_10 = p => crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex').slice(0, 10);
const bytes = p => fs.statSync(p).size;
const rel = p => path.relative(ROOT, p).replace(/\\/g, '/');

const ASSETS = [
  // انیمیشن
  'animation/sora-animation.js',
  // حالت‌ها
  ...['neutral','happy','excited','curious','surprised','confused','thinking','sad','disappointed','embarrassed','angry','listening','speaking']
    .map(n => `character/expressions/hanaso-sora-exp-${n}.svg`),
  // منبع واحد
  'character/source/build.mjs',
  'character/source/core.mjs',
  'character/source/gen-avatar.mjs',
  'character/source/gen-expgrid.mjs',
  'character/source/gen-group.mjs',
  'character/source/gen-product.mjs',
  'character/source/gen-sheet.mjs',
  'character/source/build-preview.mjs',
  'character/source/sora-body.mjs',
  'character/source/sora-head.mjs',
  // خروجی‌های bake
  'character/svg/hanaso-sora-bust.svg',
  'character/svg/hanaso-sora-face.svg',
  'character/svg/hanaso-sora-avatar.svg',
  'character/svg/hanaso-sora-character-sheet.svg',
  'character/svg/hanaso-sora-exp-grid.svg',
  'character/svg/group-duo-paper.svg',
  'character/svg/group-duo-indigo.svg',
  'character/svg/group-trio-paper.svg',
  'character/svg/group-trio-indigo.svg',
  'character/svg/product-desktop.svg',
  'character/svg/product-mobile.svg',
  // کانسپت‌ها
  'concepts/source/core.mjs',
  'concepts/source/kit3.mjs',
  'concepts/source/builder3.mjs',
  'concepts/source/gen-concepts.mjs',
  ...['a','b','c'].flatMap(c => [`concepts/svg/concept-${c}-bust.svg`, `concepts/svg/concept-${c}-face.svg`]),
  'concepts/svg/concepts-comparison.svg',
  // پیش‌نمایش
  'preview/index.html',
].filter(p => fs.existsSync(path.join(ROOT, p)));

const assets = ASSETS.map(p => ({ path: rel(p), bytes: bytes(path.join(ROOT, p)), md5_10: md5_10(path.join(ROOT, p)) }));
const total = assets.reduce((s, a) => s + a.bytes, 0);

const manifest = {
  name: 'HANASO Third Character — «سورا» (Sora)',
  version: '1.0.0',
  branch: 'main',
  date: '2026-11-27',
  mission: 'TASK-CHAR-03 — Design the Third HANASO Character (half-body only, style reference: the second character Yamada)',
  direction: 'Cheerful Chinese Student — Concept A of 3 (VLM-selected, cast-grounded round)',
  production_method: '100% Code-Based Illustration — SVG Kit (Node ESM) → baked outputs; zero image-generation',
  identity: {
    registry_id: 'chr-sora',
    nameJa: 'ソラ',
    nameFa: 'سورا',
    role: 'companion-2',
    colorToken: 'speaker-3 (#5a6b3a زیتونی · روشن #b7cc93)',
    voiceId: 'vv-female-05-young (VOICEVOX 東北きりたん، F0≈250Hz — بازگردانی P2 #201)',
    apparent_age: '~19-20',
    archetype: 'دانشجوی بین‌المللی چینی در توکیو — هم‌سن مخاطب، آینهٔ یادگیرنده؛ شاد، کنجکاو، شجاع در امتحان جملات جدید',
    visual_signature: 'باب مشکی-بادمجانی با چتری صاف + سنجاق‌کاغذیِ درنای سرخ + سالوپت زیتونی + عنبیهٔ خزه‌ای',
  },
  master_source: 'character/source/sora-head.mjs + sora-body.mjs (single source of truth)',
  rebuild: 'cd character/source && node build.mjs && node gen-expgrid.mjs && node gen-avatar.mjs && node gen-sheet.mjs && node gen-group.mjs && node gen-product.mjs && node build-preview.mjs',
  frame_bust: '150 55 300 345 — identical to HANA & YAMADA (crop-compatible)',
  expressions: ['neutral','happy','excited','curious','surprised','confused','thinking','sad','disappointed','embarrassed','angry','listening','speaking'],
  adr018_tag_mapping: {
    neutral: 'neutral',
    happy: 'happy',
    surprised: 'surprised',
    apologetic: 'disappointed',
    thinking: 'thinking',
    sad: 'sad',
    confident: 'happy',
  },
  animation: {
    controller: 'animation/sora-animation.js (adapted from YAMADA v1.0 controller, itself from HANA v2.5)',
    api: [
      'HANASOSora.mount(svg,{prefix})',
      'setState(idle|speaking|listening|happy|excited|surprised|confused|thinking|sad|angry|curious)',
      'speak(ms,onEnd)',
      'setGaze(x,y)',
      'clearGaze()',
      'pause()',
      'resume()',
      'destroy()',
    ],
    verified_live: 'chromium headless: mount OK · 11 states OK · gaze/clearGaze OK · speak() cycles 4 visemes (smile-open, o-small, o-big, line-soft) · zero JS errors',
  },
  style_reference: {
    primary: 'Yamada (hanaso-second-character-v1, concept-A v1.0) — per owner instruction «کاراکتر دوم»',
    secondary: 'Hana (hanaso-main-character-v1 v2.6) — female-scale eye construction + neck pattern (v2.4)',
    non_negotiables: 'جوهر قهوه‌ای گرم (نه مشکی) · سه‌وزن خط 2.2/1.5-1.8/1.1-1.3 · چشم هم‌ساختار (سفیدی+گرادیان عنبیه+مردمک+دو هایلایت+مژهٔ تک‌خط+خط پلک پایین) · سایهٔ دو سطحی نرم + AO · کادر 150 55 300 345 · Rig هم‌نام',
  },
  red_echo_thread: 'پاپیون هانا #B94A42 · نوار یامادا #B8502F · درنای سورا #BE4A33 — اکوی سرخ مشترک گروه',
  assets,
  total_bytes: total,
  verification: {
    vlm_rounds: 9,
    final_gate: 'DELIVER (vlm/vlm-final-gate.json)',
    family_gate: 'coherence 8.5/10 · distinctness 9/10 (vlm/vlm-family-gate2.json)',
    product_gate: 'APPROVE desktop+mobile (vlm/vlm-product3.json)',
    live_controller: 'ALL LIVE TESTS PASS (animation/test-animation.mjs)',
  },
  scope_guard: 'فقط نیم‌تنه — بدون تمام‌قد/۳-۴/نیم‌رخ/Turnaround؛ بدون تغییر فایل‌های هانا و یامادا؛ ادغام در ریجستری محصول (پرکردن manifest سورا در ریپوی hanaso) = تسک مهندسی جداگانه (سابقهٔ یامادا)',
};
fs.writeFileSync(path.join(ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`✓ manifest.json — ${assets.length} assets, ${(total / 1024).toFixed(0)} KB total`);
