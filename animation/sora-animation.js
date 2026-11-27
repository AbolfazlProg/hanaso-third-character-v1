/**
 * HANASO Sora Animation Controller — v1.0 (Third Character — adapted from the YAMADA v1.0 controller, itself from HANA v2.5)
 * ---------------------------------------------------------------------------
 * کنترلر انیمیشن شخصیت «سورا» (شخصیت سوم HANASO) — اقتباس مستقیم کنترلر سورا v1.0 (خودش از هانا v2.5)؛
 * کاملاً Vanilla (rAF)، بدون وابستگی. موی کوتاه ⇒ زنجیرهٔ موی پشت وجود ندارد و
 * گاردهای if آن خودکار غیرفعال می‌شوند؛ بقیهٔ مالکیت‌ها همان است.
 * شخصیت باید به‌صورت Inline SVG با ساختار Rig استاندارد در صفحه باشد.
 *
 * ساختار مورد انتظار (با پیشوند قابل‌تنظیم):
 *   #<p>rig-head, #<p>rig-torso, #<p>rig-chest, #<p>rig-arm-l, #<p>rig-arm-r
 *   #<p>hair-back-low > #<p>hair-back-low-a + #<p>hair-back-tip   (v2.5 — زنجیرهٔ موی پشت)
 *   #<p>eye-<s> > #<p>eye-<s>-white (سفیدی+عنبیه، کلیپ‌شده) + #<p>eye-<s>-lid (فلپ پلک)
 *   #<p>brow-<s>, #<p>mouth > #<p>mouth-<kind>...
 *
 * ═══ مالکیت اجزا (Single-Writer — قانون عدم تداخل) ═══
 *   چشم (eye group)     : فقط rotate ثابتِ bake — runtime دست نمی‌زند
 *   سفیدی (eye-white)   : تنفس نیست؛ فقط eyeOpen>1 ⇒ scaleY ظریف (تنها نویسنده: eyeOpen)
 *   پلک (eye-lid)        : translateY — نتیجهٔ max(eyeOpen, blink) ⇒ پلک و حالت چهره هرگز
 *                          پلک را در دو جهت مختلف نمی‌کشند
 *   عنبیه (eye-iris)     : گاز (state + override + micro-saccade) و pupilScale
 *   ابرو                  : پارامترهای حالت (dy/rot) با درون‌یابی میرا
 *   دهان                  : صحبت (در حال فعال) > حالت (غیرفعال)
 *   سر (rig-head)         : فقط headRot حالت (+ تکان ظریف هنگام صحبت) — هیچ نوسان محیطی نیست
 *   موی جلو (hair-front)  : follow-through فنری از زاویهٔ سر (v2.5: فنر به‌جای lag مرتبهٔ اول)
 *   موی پشت (hair-back-low): v2.5 — دو ترنسفورم پیوسته روی wrapper:
 *                          ۱) چرخش هم‌صفِ سر حول پیوت گردن (حرکت اصلی — مثل Parent واقعی،
 *                             بدون خروج از z-order پشت تنه)
 *                          ۲) تاب فنری حول پیوت جمجمه (حرکت ثانویه — تأخیر + میرایی + سرریز کوچک)
 *   نوک موی پشت (hair-back-tip): خمِ فنری مستقل حول پیوت بالای خودش — دیرتر و نرم‌تر از
 *                          ریشه (تفکیک حرکت ریشه/نوک طبق بند ۵.۳ مأموریت)
 *   سینه (rig-chest)      : «فقط» تنفس — تنهایی گروه متحرک بدن در Idle
 *   بازوها                : جفت‌شده با فاز تنفس (±0.22°) — حرکت شانه بسیار محدود
 *   گردن/یقه/ربان/دامن/پاها: هرگز transform نمی‌گیرند (ایستا)
 *
 * ═══ اولویت هم‌زمانی ═══
 *   Blink ≤ Speaking هم‌زمان مجاز است (بلنک ادامه دارد، فقط کمی کم‌تعدادتر).
 *   Expression + Gaze هم‌زمان مجاز (مالک اجزای مختلف).
 *   Speaking مالک دهان است تا پایان؛ سپس دهان به حالت فعلی برمی‌گردد.
 *   تغییر setState در میانهٔ هر انیمیشن = درون‌یابی میرا ⇒ بدون پرش.
 *
 * ═══ طراحی تنفس v1.4 (جایگزین squash کل تنه) ═══
 *   سیکل ۴.۴ثانیه‌ای چهارفازی: بازشدن ۳۶٪ (ease-in-out) → مکث ۱۴٪ →
 *   آرامش ۳۶٪ (ease-in-out) → مکث کوتاه ۱۴٪.
 *   دامنه: scaleY ≤ 0.۶٪ و scaleX ≤ 0.۳۵٪ حول جناغ (300,338) — فقط rig-chest.
 *   سر/صورت/گردن/یقه: جابه‌جایی صفر. در نمایش ۴۰۰px حرکت سینه < ۰.۵px (نامحسوس).
 *   prefers-reduced-motion: تنفس و نویز نگاه غیرفعال.
 *
 * API:
 *   HANASOSora.mount(svgEl, {prefix, reducedMotion}) → controller
 *   controller.setState('idle'|'speaking'|'listening'|'happy'|'surprised'|'confused'|'thinking'|'sad'|'angry'|'curious'|'excited')
 *   controller.speak(durationMs, onEnd?) · setSpeaking(bool)
 *   controller.setGaze(x, y) · lookAtSpeaker(dir) · clearGaze()
 *   controller.pause() / resume() / destroy()
 */
(() => {
  'use strict';

  const STATES = {
    // پارامترها از Expression Sheet منبع واحد سورا (build.mjs) — همان ۱۳ حالت
    idle: {
      browDyL: 0, browRotL: 0, browDyR: 0, browRotR: 0,
      eyeOpenL: 1, eyeOpenR: 1, pupilScale: 1,
      lidTiltL: 0, lidTiltR: 0, squint: 0,
      gazeX: 0, gazeY: 0, mouth: 'smile', blush: 0.06, headRot: 0,
    },
    speaking: {
      browDyL: -0.5, browRotL: 2, browDyR: 0.5, browRotR: -1,
      eyeOpenL: 0.9, eyeOpenR: 0.72, pupilScale: 1,
      lidTiltL: 0, lidTiltR: 0, squint: 0.12,
      gazeX: 0.3, gazeY: 0, mouth: 'smile-open', blush: 0.1, headRot: 0,
    },
    listening: {
      browDyL: -2, browRotL: 0, browDyR: -2, browRotR: 0,
      eyeOpenL: 1.02, eyeOpenR: 1.02, pupilScale: 1,
      lidTiltL: 1, lidTiltR: -1, squint: 0.2,
      gazeX: 0.7, gazeY: 0.15, mouth: 'smile', blush: 0.08, headRot: -4,
    },
    happy: {
      browDyL: -1, browRotL: 2, browDyR: -1, browRotR: -2,
      eyeOpenL: 0.84, eyeOpenR: 0.84, pupilScale: 1.02,
      lidTiltL: 1.5, lidTiltR: -1.5, squint: 0.52,
      gazeX: 0, gazeY: -0.1, mouth: 'smile', blush: 0.18, headRot: 0,
    },
    excited: {
      browDyL: -4.5, browRotL: 5, browDyR: -4.5, browRotR: -5,
      eyeOpenL: 1.15, eyeOpenR: 1.15, pupilScale: 1.14,
      lidTiltL: 2, lidTiltR: -2, squint: 0.12,
      gazeX: 0, gazeY: -0.15, mouth: 'smile-open', blush: 0.3, headRot: 0,
    },
    surprised: {
      browDyL: -4, browRotL: 0, browDyR: -4, browRotR: 0,
      eyeOpenL: 1.2, eyeOpenR: 1.2, pupilScale: 1.12,
      lidTiltL: 0, lidTiltR: 0, squint: 0,
      gazeX: 0, gazeY: -0.15, mouth: 'o-big', blush: 0.12, headRot: 0,
    },
    confused: {
      browDyL: 1.5, browRotL: 7, browDyR: -3, browRotR: -4,
      eyeOpenL: 0.86, eyeOpenR: 0.9, pupilScale: 0.98,
      lidTiltL: -1.5, lidTiltR: 1, squint: 0,
      gazeX: -0.45, gazeY: 0.12, mouth: 'squiggle', blush: 0.05, headRot: -2,
    },
    thinking: {
      browDyL: -2.5, browRotL: -5, browDyR: 1, browRotR: 3,
      eyeOpenL: 0.82, eyeOpenR: 0.86, pupilScale: 0.9,
      lidTiltL: 0, lidTiltR: 1.5, squint: 0,
      gazeX: 0.5, gazeY: -0.3, mouth: 'line-pressed', blush: 0.06, headRot: 3,
    },
    sad: {
      browDyL: 2, browRotL: -11, browDyR: 2, browRotR: 11,
      eyeOpenL: 0.64, eyeOpenR: 0.64, pupilScale: 1.08,
      lidTiltL: -4, lidTiltR: 4, squint: 0,
      gazeX: 0, gazeY: 0.35, mouth: 'frown', blush: 0.1, headRot: -3,
    },
    angry: {
      browDyL: 3.5, browRotL: 13, browDyR: 3.5, browRotR: -13,
      eyeOpenL: 0.68, eyeOpenR: 0.68, pupilScale: 0.84,
      lidTiltL: 2.5, lidTiltR: -2.5, squint: 0,
      gazeX: 0, gazeY: 0.2, mouth: 'frown-firm', blush: 0.1, headRot: -1,
    },
    curious: {
      browDyL: -4, browRotL: -10, browDyR: 1.5, browRotR: 2,
      eyeOpenL: 1.12, eyeOpenR: 0.85, pupilScale: 1.08,
      lidTiltL: 2, lidTiltR: 0, squint: 0,
      gazeX: 0.7, gazeY: -0.35, mouth: 'o-small', blush: 0.08, headRot: -4,
    },
  };
  const CFG = {
    blinkMin: 2200, blinkMax: 5600, blinkDownMs: 110, blinkUpMs: 90, doubleBlinkChance: 0.18,
    // تنفس v1.4 — چهارفازه، دامنهٔ میکروسکوپی، فقط rig-chest
    breathCycle: 4400,
    breathSy: 0.006, breathSx: 0.0035,      // ≤0.6% عمودی / ≤0.35% افقی حول جناغ
    armBreathDeg: 0.22,                     // بالارفتن ظریف شانه با دَم
    speakNodDeg: 0.45,                      // تکان سر فقط هنگام صحبت
    gazeSaccadeMs: [900, 2600], gazeDrift: 0.12,
    mouthCycleMs: [95, 170],
    damp: { brow: 10, eye: 12, mouth: 8, head: 6, gaze: 14, blush: 6 },
    // v2.5 — Secondary Motion مو (فنر میرأ دومرتبه؛ ورودی = سرعت لحظه‌ای چرخش سر + جرمهٔ گرانش):
    hairRoot: { w: 9.0, z: 0.55, kv: 0.13, kg: 0.06, max: 3.0 },   // تابِ ریشهٔ موی پشت (~۱۲۰ms تأخیر)
    hairTip:  { w: 6.5, z: 0.45, kv: 0.16, kg: 0.09, max: 4.0 },  // خمِ نوک آزاد — دیرتر/نرم‌تر + سرریز محسوس‌تر
    hairRing: { w: 8.5, z: 0.55, kv: 0.09, kg: 0.05, max: 2.2 },  // تابِ حلقهٔ جمجمه (پررقابت‌ترین بخش پشت سر)
    hairFront: { w: 7.0, z: 0.65, kp: 0.20 },                     // follow-through موی جلو (بهنجارشده: تفاضل لبهٔ دسته/باند پشت ≤۰.۷px — بدون بازشدن درز)
  };

  const MOUTHS_SPEAK = ['line-soft', 'o-small', 'smile-open', 'o-small', 'line-soft', 'o-big'];

  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // ease-in-out سینوسی — نرم در هر دو سر (نه bounce)
  const easeIO = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));

  /* فاز تنفس: 0→1→0 با مکث‌های طبیعی — [expand | hold | relax | pause] */
  function breathPhase(tSec) {
    const c = CFG.breathCycle / 1000;
    const ph = (tSec % c) / c;
    if (ph < 0.36) return easeIO(ph / 0.36);        // دَم (بازشدن)
    if (ph < 0.50) return 1;                        // مکث طبیعی
    if (ph < 0.86) return 1 - easeIO((ph - 0.50) / 0.36); // بازدم (آرامش)
    return 0;                                       // مکث کوتاه پیش از سیکل بعد
  }

  class HANASOSora {
    constructor(svg, opts = {}) {
      this.svg = svg;
      this.p = opts.prefix || 'h-';
      this.rm = opts.reducedMotion || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
      this.el = {};
      for (const k of ['rig-head', 'rig-torso', 'rig-chest', 'rig-arm-l', 'rig-arm-r', 'eye-l', 'eye-r', 'brow-l', 'brow-r', 'mouth', 'blush', 'hair-front', 'hair-back-low', 'hair-back-low-a', 'hair-back-tip', 'hair-back-top']) {
        this.el[k] = svg.querySelector(`#${this.p}${k}`);
      }
      const hp = this.el['rig-head'] && this.el['rig-head'].getAttribute('data-pivot-px');
      this.headPivotPx = hp ? hp.split(/[\s,]+/).map(Number) : null;
      // v2.5 — وضعیت فنرهای Secondary Motion مو
      this._hair = { prevHead: 0, swing: 0, swingV: 0, bend: 0, bendV: 0, sway: 0, swayV: 0, ring: 0, ringV: 0 };
      this.eyes = {};
      for (const s of ['l', 'r']) {
        this.eyes[s] = {
          eye: this.el[`eye-${s}`],
          white: svg.querySelector(`#${this.p}eye-${s}-white`),
          iris: svg.querySelector(`#${this.p}eye-${s}-iris`),
          lid: svg.querySelector(`#${this.p}eye-${s}-lid`),
          lidrot: svg.querySelector(`#${this.p}eye-${s}-lidrot`),   // v1.5 — شیب لبهٔ مژه
          lower: svg.querySelector(`#${this.p}eye-${s}-lower`),     // v1.5 — squint پلک پایین
        };
      }
      this.mouths = {};
      if (this.el.mouth) {
        for (const m of this.el.mouth.children) {
          const kind = (m.id || '').replace(`${this.p}mouth-`, '');
          if (kind) this.mouths[kind] = m;
        }
      }
      this.cur = { ...STATES.idle };
      this.target = { ...STATES.idle };
      this.stateName = 'idle';
      this.speaking = false;
      this.speakUntil = 0;
      this.paused = false;
      this.destroyed = false;
      this._t0 = performance.now();
      this._nextBlink = performance.now() + rand(CFG.blinkMin, CFG.blinkMax);
      this._blinkT = -1; // -1 = باز
      this._blinkQueue = [];
      this._gazeNoise = { x: 0, y: 0, tx: 0, ty: 0, next: 0 };
      this._mouthIdx = 0;
      this._nextMouthSwitch = 0;
      this._activeMouth = null;

      this._prepareStyles();
      this._loop = this._loop.bind(this);
      this._raf = requestAnimationFrame(this._loop);
      if (typeof matchMedia !== 'undefined') {
        this._rmMQ = matchMedia('(prefers-reduced-motion: reduce)');
        this._rmHandler = (ev) => { this.rm = ev.matches; };
        if (this._rmMQ.addEventListener) this._rmMQ.addEventListener('change', this._rmHandler);
      }
    }

    /* پیوت‌ها از data-* پختهٔ منبع خوانده می‌شوند — bake و runtime هم‌منبع */
    _prepareStyles() {
      const piv = (el, attr) => {
        if (!el) return null;
        const v = (el.getAttribute(attr) || '').split(/[\s,]+/).map(Number);
        return v.length === 2 && isFinite(v[0]) && isFinite(v[1]) ? v : null;
      };
      const bboxPiv = (el, fx = 0.5, fy = 0.5) => {
        if (!el) return null;
        try { const b = el.getBBox(); return [b.x + b.width * fx, b.y + b.height * fy]; } catch (e) { return null; }
      };
      this._bboxPiv = bboxPiv;
      this.headPivot = this.headPivotPx || piv(this.el['rig-head'], 'data-pivot-px') || [300, 332];
      this.hairPivot = piv(this.el['hair-front'], 'data-pivot-px') || [300, 170];
      // v2.5 — پیوت‌های زنجیرهٔ موی پشت (از bake؛ برای هر نما متفاوت)
      this.lowSkullPivot = piv(this.el['hair-back-low'], 'data-pivot-px') || this.headPivot;
      this.tipPivot = piv(this.el['hair-back-tip'], 'data-pivot-px') || [300, 278];
      this.ringPivot = piv(this.el['hair-back-top'], 'data-pivot-px') || [300, 196];
      this.chestPivot = piv(this.el['rig-chest'], 'data-pivot-px') || [300, 338];
      this.armPivot = {
        l: piv(this.el['rig-arm-l'], 'data-pivot-px') || bboxPiv(this.el['rig-arm-l'], 0.5, 0.06),
        r: piv(this.el['rig-arm-r'], 'data-pivot-px') || bboxPiv(this.el['rig-arm-r'], 0.5, 0.06),
      };
      this.browPivot = {
        l: piv(this.el['brow-l'], 'data-origin') || bboxPiv(this.el['brow-l']),
        r: piv(this.el['brow-r'], 'data-origin') || bboxPiv(this.el['brow-r']),
      };
      for (const s of ['l', 'r']) {
        const E = this.eyes[s];
        E.origin = piv(E.eye, 'data-origin') || bboxPiv(E.eye);
        E.lidClosedDy = E.lid ? parseFloat(E.lid.getAttribute('data-lid-closed-dy')) : NaN;
        E.lidLiftDy = E.lid ? parseFloat(E.lid.getAttribute('data-lid-lift-dy') || '0') : 0;
        E.lidRotPivot = E.lidrot ? piv(E.lidrot, 'data-origin') : null;   // v1.5
      }
      if (this.el.blush) this.el.blush.style.transition = 'opacity .5s ease';
    }
    _rot(p, deg) { return `translate(${p[0]}px, ${p[1]}px) rotate(${deg}deg) translate(${-p[0]}px, ${-p[1]}px)`; }
    _squash(p, sx, sy) { return `translate(${p[0]}px, ${p[1]}px) scale(${sx}, ${sy}) translate(${-p[0]}px, ${-p[1]}px)`; }

    /* ---------- API عمومی ---------- */
    setState(name) {
      if (!STATES[name]) throw new Error(`HANASO: state نامعتبر «${name}»`);
      this.stateName = name;
      if (!this.speaking) this.target = { ...STATES[name] };
      return this;
    }
    speak(durationMs = 3000, onEnd) {
      this.speaking = true;
      this.speakUntil = performance.now() + durationMs;
      this._speakEnd = onEnd || null;
      this.target = { ...STATES.speaking };
      return this;
    }
    setSpeaking(on) {
      if (on) { this.speaking = true; this.speakUntil = Infinity; this.target = { ...STATES.speaking }; }
      else { this.speaking = false; this.speakUntil = 0; this.target = { ...STATES[this.stateName] }; }
      return this;
    }
    setGaze(x, y) { this.gazeOverride = [clamp(x, -1, 1), clamp(y, -1, 1)]; return this; }
    lookAtSpeaker(dir = 1) { return this.setGaze(0.7 * dir, 0.08); }
    clearGaze() { this.gazeOverride = null; return this; }
    pause() { this.paused = true; return this; }
    resume() { this.paused = false; return this; }
    destroy() {
      this.destroyed = true;
      cancelAnimationFrame(this._raf);
      if (this._rmMQ && this._rmHandler && this._rmMQ.removeEventListener) {
        this._rmMQ.removeEventListener('change', this._rmHandler);
      }
    }

    /* ---------- حلقهٔ اصلی ---------- */
    _loop(now) {
      if (this.destroyed) return;
      const dt = Math.min(0.05, (now - (this._lastT || now)) / 1000);
      this._lastT = now;
      if (!this.paused) this._tick(dt, now);
      this._raf = requestAnimationFrame(this._loop);
    }

    _tick(dt, now) {
      const T = (now - this._t0) / 1000;
      if (this.speaking && now >= this.speakUntil) {
        this.speaking = false;
        this.target = { ...STATES[this.stateName] };
        if (this._speakEnd) { const f = this._speakEnd; this._speakEnd = null; f(); }
      }
      const d = CFG.damp;
      const k = (rate) => 1 - Math.exp(-rate * dt);
      for (const key of Object.keys(this.cur)) {
        const v = this.cur[key], tv = this.target[key];
        if (typeof v === 'number' && typeof tv === 'number') {
          const grp = key.startsWith('brow') ? 'brow' : key.startsWith('eye') || key.startsWith('pupil') || key.startsWith('lid') || key === 'squint' ? 'eye'
            : key.startsWith('gaze') ? 'gaze' : key === 'blush' ? 'blush' : key.startsWith('head') ? 'head' : 'other';
          this.cur[key] = lerp(v, tv, k(d[grp] || 8));
        } else {
          this.cur[key] = tv;
        }
      }
      if (!this.rm) {
        if (now > this._gazeNoise.next) {
          this._gazeNoise.tx = rand(-1, 1) * CFG.gazeDrift;
          this._gazeNoise.ty = rand(-1, 1) * CFG.gazeDrift * 0.6;
          this._gazeNoise.next = now + rand(CFG.gazeSaccadeMs[0], CFG.gazeSaccadeMs[1]);
        }
        this._gazeNoise.x = lerp(this._gazeNoise.x, this._gazeNoise.tx, k(3));
        this._gazeNoise.y = lerp(this._gazeNoise.y, this._gazeNoise.ty, k(3));
      }
      this._applyPose(T, dt);
      this._applyEyes(now);
      this._applyBrows();
      this._applyMouth(now);
      this._applyBlush();
    }

    /* ---------- بدن: سر/موی پشت/موی جلو/تنفس/بازو (v2.5) ----------
       • سر: هیچ نوسان محیطی — فقط headRot حالت (+تکان ظریف صحبت)
       • موی پشت: حرکت اصلی (چرخش هم‌صف سر حول پیوت گردن — wrapper بیرون از
         rig-head اما دقیقاً هم‌پیوت؛ z-order پشت تنه حفظ می‌شود) + تاب ثانویهٔ فنری
         حول پیوت جمجمه. نوک آزاد (hair-back-tip) خم فنری مستقل با تأخیر بیشتر دارد.
       • موی جلو: follow-through فنری حول تاج
       • تنفس: فقط rig-chest با دامنهٔ میکروسکوپی؛ گردن/یقه/سر کاملاً ایستا
       • بازوها: جفت با فاز تنفس (شانهٔ بسیار محدود) */
    _applyPose(T, dt = 1 / 60) {
      const c = this.cur;
      const nod = this.speaking && !this.rm ? Math.sin(T * 6.0) * CFG.speakNodDeg : 0;
      const headAngle = c.headRot + nod;
      if (this.el['rig-head']) {
        this.el['rig-head'].style.transform = this._rot(this.headPivot, headAngle.toFixed(3));
      }
      // ═══ v2.5 — Secondary Motion مو (فنر میرأ دومرتبه) ═══
      const h = this._hair;
      if (!this.rm) {
        const headVel = (headAngle - h.prevHead) / Math.max(dt, 1e-4);
        h.prevHead = headAngle;
        // تاب ریشهٔ موی پشت — مقاومت اینرسی (سرعت‌خور) + گرانش (زاویه‌خور کوچک:
        // جرم آویزان در سرِ کج کمی رو به عمود می‌ماند)
        const R = CFG.hairRoot;
        const sT = clamp(-headVel * R.kv - headAngle * R.kg, -R.max, R.max);
        h.swingV += (R.w * R.w * (sT - h.swing) - 2 * R.z * R.w * h.swingV) * dt;
        h.swing += h.swingV * dt;
        // حلقهٔ جمجمه — پررقابت‌ترین بخش موی پشت (نوار عمق کنار گونه‌ها + نوک‌های کنار گردن):
        // تاب ظریف مستقل داخل rig-head (باقی می‌ماند پشت صورت/قفل‌ها)
        const RG = CFG.hairRing;
        const rT = clamp(-headVel * RG.kv - headAngle * RG.kg, -RG.max, RG.max);
        h.ringV += (RG.w * RG.w * (rT - h.ring) - 2 * RG.z * RG.w * h.ringV) * dt;
        h.ring += h.ringV * dt;
        // خم نوک آزاد — نرم‌تر و دیرتر (پس از توقف سر هم حرکتش را ادامه می‌دهد،
        // سپس با میرایی می‌نشیند — بدون لرزش طولانی)
        const P2 = CFG.hairTip;
        const bT = clamp(-headVel * P2.kv - headAngle * P2.kg, -P2.max, P2.max);
        h.bendV += (P2.w * P2.w * (bT - h.bend) - 2 * P2.z * P2.w * h.bendV) * dt;
        h.bend += h.bendV * dt;
        // follow-through موی جلو — فنر حول تاج (جایگزین lag مرتبهٔ اول v1.4)
        const F = CFG.hairFront;
        const wT = -headAngle * F.kp;
        h.swayV += (F.w * F.w * (wT - h.sway) - 2 * F.z * F.w * h.swayV) * dt;
        h.sway += h.swayV * dt;
      } else {
        h.prevHead = headAngle; h.swing = 0; h.swingV = 0;
        h.bend = 0; h.bendV = 0; h.sway = 0; h.swayV = 0;
        h.ring = 0; h.ringV = 0;
      }
      // حلقهٔ جمجمه: تاب ظریف حول پیوت تاجِ پشت (داخل rig-head — فقط تفاضل ثانویه)
      if (this.el['hair-back-top'] && this.ringPivot) {
        this.el['hair-back-top'].style.transform = Math.abs(h.ring) > 0.01 ? this._rot(this.ringPivot, h.ring.toFixed(3)) : '';
      }
      // wrapper موی پشت: چرخش هم‌صف سر (گردن) ∘ تاب فنری (جمجمه) — در سکون دقیقاً
      // هم‌تراز Parent می‌نشیند (تاب→۰) ⇒ هیچ درزی با حلقهٔ جمجمه باز نمی‌شود
      if (this.el['hair-back-low'] && this.headPivot) {
        let t = this._rot(this.headPivot, headAngle.toFixed(3));
        if (Math.abs(h.swing) > 0.01) t += ' ' + this._rot(this.lowSkullPivot, h.swing.toFixed(3));
        this.el['hair-back-low'].style.transform = t;
      }
      // نوک آزاد: خم مستقل حول پیوت بالای خودش (تفکیک ریشه/نوک)
      if (this.el['hair-back-tip'] && this.tipPivot) {
        this.el['hair-back-tip'].style.transform = Math.abs(h.bend) > 0.01 ? this._rot(this.tipPivot, h.bend.toFixed(3)) : '';
      }
      // موی جلو — تاب فنری حول تاج (واکنش به سر، نه نویز مستقل)
      if (this.el['hair-front']) {
        this.el['hair-front'].style.transform = this._rot(this.hairPivot, h.sway.toFixed(3));
      }
      // تنفس — قلب v1.4
      const bv = this.rm ? 0 : breathPhase(T);
      if (this.el['rig-chest']) {
        const sy = 1 + bv * CFG.breathSy, sx = 1 + bv * CFG.breathSx;
        this.el['rig-chest'].style.transform = this._squash(this.chestPivot, sx.toFixed(5), sy.toFixed(5));
      }
      // بازوها — با دَم کمی بالا (حرکت شانه بسیار محدود)
      const arm = this.rm ? 0 : bv * CFG.armBreathDeg;
      if (this.el['rig-arm-l'] && this.armPivot.l) this.el['rig-arm-l'].style.transform = this._rot(this.armPivot.l, (-arm).toFixed(3));
      if (this.el['rig-arm-r'] && this.armPivot.r) this.el['rig-arm-r'].style.transform = this._rot(this.armPivot.r, arm.toFixed(3));
      // rig-torso عمداً بدون transform می‌ماند (v1.3 squash کل تنه حذف شد — عروسک‌شدن)
    }

    /* ---------- چشم‌ها (v1.4) ----------
       سفیدی: فقط eyeOpen>1 کمی بلندتر (حول مرکز چشم) — عنبیه گرد می‌ماند.
       پلک: translateY خالص = max(حالت, پلک‌زدن) — مژه در لبه، بدون تودهٔ سیاه. */
    _applyEyes(now) {
      const c = this.cur;
      const gx = clamp((this.gazeOverride ? this.gazeOverride[0] : c.gazeX) + this._gazeNoise.x, -1, 1);
      const gy = clamp((this.gazeOverride ? this.gazeOverride[1] : c.gazeY) + this._gazeNoise.y, -1, 1);
      for (const s of ['l', 'r']) {
        const E = this.eyes[s];
        if (!E.eye) continue;
        const open = clamp(c[`eyeOpen${s === 'l' ? 'L' : 'R'}`], 0.05, 1.3);
        // سفیدی — بازشدگی اضافه (فقط open>1)
        if (E.white && E.origin) {
          const wsy = 1 + Math.max(0, open - 1) * 0.3;
          E.white.style.transform = wsy > 1.004 ? this._squash(E.origin, 1, wsy.toFixed(4)) : '';
        }
        // عنبیه — نگاه + مقیاس
        if (E.iris) {
          E.iris.style.transform = `translate(${(gx * 2.6).toFixed(2)}px, ${(gy * 2).toFixed(2)}px) scale(${c.pupilScale.toFixed(3)})`;
        }
        // پلک — مالکیت مشترکِ حل‌شده: dy نهایی = max(dy حالت, dy پلک‌زدن)
        if (E.lid && isFinite(E.lidClosedDy)) {
          const exprDy = -Math.max(0, open - 1) * E.lidLiftDy + (1 - Math.min(1, open)) * E.lidClosedDy;
          let blinkDy = 0;
          if (this._blinkT >= 0) {
            const bt = now - this._blinkT;
            const total = CFG.blinkDownMs + CFG.blinkUpMs;
            if (bt < CFG.blinkDownMs) blinkDy = (bt / CFG.blinkDownMs) * E.lidClosedDy;
            else if (bt < total) blinkDy = (1 - (bt - CFG.blinkDownMs) / CFG.blinkUpMs) * E.lidClosedDy;
            else { this._blinkT = -1; this._scheduleBlink(now); }
          }
          const dy = Math.max(exprDy, blinkDy);
          E.lid.style.transform = `translate(0px, ${dy.toFixed(2)}px)`;
        }
        // v1.5 — شیب لبهٔ مژه (بازیگری چشم): rotate خالص حول مبدأ پخته
        if (E.lidrot && E.lidRotPivot) {
          const tilt = c[`lidTilt${s === 'l' ? 'L' : 'R'}`] || 0;
          E.lidrot.style.transform = this._rot(E.lidRotPivot, tilt.toFixed(2));
        }
        // v1.5 — squint: بالاآمدن پلک پایین (چشم خندان)
        if (E.lower) {
          E.lower.style.transform = `translate(0px, ${(-(c.squint || 0) * 3.2).toFixed(2)}px)`;
        }
      }
      // زمان‌بندی پلک بعدی (صف پلک دوبل) — بلنک هنگام صحبت ادامه دارد، کمی کم‌تر
      if (this._blinkT < 0 && now >= this._nextBlink && !this.rm) {
        this._blinkT = now;
        if (Math.random() < CFG.doubleBlinkChance) this._blinkQueue.push(now + 320);
      } else if (this._blinkT < 0 && this._blinkQueue.length && now >= this._blinkQueue[0]) {
        this._blinkQueue.shift();
        this._blinkT = now;
      }
    }
    _scheduleBlink(now) {
      this._nextBlink = now + rand(CFG.blinkMin, CFG.blinkMax) * (this.speaking ? 1.25 : 1);
    }

    _applyBrows() {
      const c = this.cur;
      const bt = (el, p, dy, rot) => {
        if (!el) return;
        el.style.transform = p
          ? `translate(0px, ${dy.toFixed(2)}px) ${this._rot(p, rot.toFixed(2))}`
          : `translateY(${dy.toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`;
      };
      bt(this.el['brow-l'], this.browPivot.l, c.browDyL, c.browRotL);
      bt(this.el['brow-r'], this.browPivot.r, c.browDyR, c.browRotR);
    }

    _applyMouth(now) {
      if (!this.el.mouth || !Object.keys(this.mouths).length) return;
      let want;
      if (this.speaking && !this.rm) {
        if (now >= this._nextMouthSwitch) {
          this._mouthIdx = (this._mouthIdx + 1) % MOUTHS_SPEAK.length;
          this._nextMouthSwitch = now + rand(CFG.mouthCycleMs[0], CFG.mouthCycleMs[1]);
        }
        want = MOUTHS_SPEAK[this._mouthIdx];
      } else {
        want = this.speaking ? 'smile-open' : this.target.mouth;
      }
      if (!this.mouths[want]) want = 'line-soft';
      if (!this.mouths[want]) return;
      if (want !== this._activeMouth) {
        for (const [kind, m] of Object.entries(this.mouths)) {
          m.style.transition = this.rm ? 'none' : 'opacity 70ms linear';
          m.style.opacity = kind === want ? '1' : '0';
        }
        this._activeMouth = want;
      }
    }

    _applyBlush() {
      if (this.el.blush) this.el.blush.style.opacity = clamp(this.cur.blush, 0, 1).toFixed(2);
    }
  }

  const api = { HANASOSora, HANASOCharacter: HANASOSora, mount: (svg, opts) => new HANASOSora(svg, opts), STATES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else (typeof window !== 'undefined' ? window : globalThis).HANASOSora = api;
})();
