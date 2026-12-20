# Storefront Studio — دفتر جریان

> دفتر اختصاصی استاندارد طراحی فروشگاه‌ها. آخرین به‌روزرسانی: **۲۰۲۶-۱۲-۲۰**.

## ۱) در یک نگاه
- یک سیستم طراحی canonical برای همهٔ سایت‌های فروشگاهی فارسی/RTL: `storefronts/design-system/`.
- فهرست سایت‌های زنده و پالت/ماژول امضای هرکدام: `storefronts/sites.json`.
- موتور بررسی ایستا: `storefronts/scripts/storefront-check.mjs` (بدون وابستگی، بدون شبکه).
- مهارت مسیریاب: `library/skills/storefront-design-system` (در دسترس هر جلسه از طریق router).

## ۲) دستور دقیق
```bash
node storefronts/scripts/storefront-check.mjs --all          # همهٔ سایت‌های داخل مخزن
node storefronts/scripts/storefront-check.mjs --dir fjcod    # یک سایت
python3 scripts/sync_skill_library.py && python3 mobile/build-index.py   # پس از تغییر مهارت
python3 -m unittest discover -s tests -p "test_*.py"
node scripts/doctor.mjs storefronts router repo
```

## ۳) وضعیت تأییدشده (۲۰۲۶-۱۱-۰۶)
| بررسی | نتیجه | مرز |
|---|---|---|
| محتوای سه سایت زنده (NAFAS، NIGHTLAB، LIFESTAR) | ✅ با خواندن صفحات واقعی `index / product / about` استخراج شد | فقط شواهد محتوا؛ کد و Lighthouse آن‌ها هنوز در مخزن نیست |
| `storefront-check.mjs` روی `fjcod` | ✅ اجرا شد؛ خروجی در لاگ جریان پایین | بررسی ایستا، نه رندر مرورگری |
| گیت‌های سه سایت زنده | ⚠ `pending-clone` — بدون کلون‌شدن پوشه، هیچ بررسی‌ای تأییدشده نیست | نیازمند انتقال ریپو یا افزودن پوشه |
| `node --test storefronts/tests/storefront-check.test.mjs` | ✅ ۵/۵ (fixture سالم سبز، fixture شکسته قرمز: صفحهٔ گم‌شده، `dir=ltr`، `href="#"`، فونت ریموت، دو `h1`، JSON-LD نامعتبر) | اثبات اینکه گیت «سبز کاذب» نیست |
| `python3 -m unittest tests.test_storefront_studio` | ✅ ۱۰/۱۰ | قرارداد مستندات ↔ `sites.json` ↔ router |
| تست‌های ریشه | ✅ ۶۶/۶۶ | `python3 -m unittest discover -s tests -p "test_*.py"` |
| doctor | ✅ `repo` (۳/۳) · `storefronts` (۳/۳) · `router` (۳/۳) · `mobile` (۳/۳) — ۲۴٫۷ ثانیه | اجرای واقعی همین محیط، ۲۰۲۶-۱۱-۰۶ |
| CHAM (`fjcod`, kind=app) | ✅ گیت ایستا: توکن‌ها، `:focus-visible`، `prefers-reduced-motion`، فونت self-host، هدرهای `vercel.json` | بررسی ایستا؛ رندر/UX پنل با `doctor fjcod` سنجیده می‌شود |

### یافته‌های واقعی از صفحات زنده (۲۰۲۶-۱۱-۰۶، فقط مشاهده)
- **NAFAS:** لینک‌های محصول در HTML با `/product.html?p=...` نوشته شده‌اند ولی مرور روی سایت به
  `/product?p=...` می‌رسد (rewrite ورسل). یعنی canonical باید `/product?p=` باشد، وگرنه دو آدرس
  برای یک محصول ایندکس می‌شود → بند باز گیت ۵.
- **NAFAS — باگ واقعی ۴۰۴:** صفحهٔ ۴۰۴ لینک‌هایش را **نسبی** می‌سازد؛ در آدرس تودرتو مثل
  `/assets/css/main.css` لینک «خانه» به `/assets/css/index.html` تبدیل می‌شود (بازگشت به خانه می‌شکند).
  راه‌حل: مسیرهای مطلق با `/` در قالب ۴۰۴. تا اصلاح، این بند در پروفایل `nafas` باز است.
- **NIGHTLAB:** دروازهٔ سن با `localStorage` و پیام «ذخیره نمی‌شود» — با قاعدهٔ حریم در MASTER هم‌خوان است.
- **LIFESTAR:** مقایسهٔ کافئین و پک پله‌ای ۶/۱۲/۲۴ الگوی خوبی برای `bundle-builder` و بخش «مقایسه» است.

## ۴) کارهای باز
- [ ] کلون/انتقال یکی از سه سایت (اولویت NAFAS) به `storefronts/nafas/` و سبزکردن گیت ایستا.
- [ ] اصلاح ۴۰۴ نسبی NAFAS و canonical محصولات (`/product?p=`).
- [ ] ساخت `storefronts/starter/` (توکن + پوستهٔ RTL + سبد localStorage) تا سایت جدید از صفر شروع نشود.
- [ ] افزودن بررسی لینک داخلی و `sitemap/robots` به گیت ۵؛ سپس اجرای Chromium برای سبد/drawer.

## ۵) لاگ جریان (فقط اضافه می‌شود)
- **۲۰۲۶-۱۱-۰۶** — «Storefront Studio» ساخته شد: `MASTER.md` (هفت ستون، توکن برند، تایپوگرافی فارسی،
  ۱۷ کامپوننت اجباری، بودجهٔ کارایی، ضدِّ اسلپ، DoD)، چهار قرارداد صفحه (`home`، `shop`، `product`،
  `content-and-contact`)، `motion-3d.md` (چهار لایهٔ ۳D + reveal + reduced-motion + اندازه‌گیری)،
  هفت گیت انتشار، `sites.json` با پروفایل سه سایت زنده و `cham`، موتور بررسی `storefront-check.mjs`،
  و مهارت `storefront-design-system` در کتابخانه و مسیریاب. دلیل: سه سایت قبلی هرکدام سلیقهٔ جدا داشتند؛
  از این پس یک قرارداد مشترک دارند.
- **۲۰۲۶-۱۱-۰۶ (اجرا و گیت)** — `storefronts` به `scripts/doctor.mjs` (شناسهٔ `storefronts`)، جدول پروژه‌های
  `README.md`، `docs/directives/13-storefront-studio.md`، `ROADMAP.md` و کارت‌های کنسول آیفون اضافه شد.
  گیت‌های fixture/بررسی ایستا/مستندات با `doctor storefronts` اجرا می‌شوند؛ افزودنشان به
  `.github/workflows/ci.yml` **انجام نشد** چون توکن GitHub این محیط مجوز `workflows` ندارد
  (push رد شد) — بند باز است و باید با مجوز مناسب یا از UI گیت‌هاب اضافه شود. شمارنده‌های router به
  ۶٬۰۲۰ / ۵٬۷۳۹ / ۳۰٬۰۸۶ هم‌گام و ایندکس PWA بازتولید شد. نتیجه: ۶۶ تست ریشه، ۵ تست fixture و
  doctor `repo`+`storefronts`+`router`+`mobile` سبز. رندر مرورگری، Lighthouse و دیپلوی زنده انجام **نشده** است.
- **۲۰۲۶-۱۲-۲۰ (سایت ARA — کراپ‌تاپ زنانه)** — اولین سایت کامل فروشگاهی از صفر طبق MASTER:
  `ara/` (Vite 7 + React 19 + Tailwind ۴ + Lenis، MPA ده‌فایلی: index/shop/product/about/contact/
  shipping/returns/privacy/terms/404). نتیجهٔ `storefront-check` روی `--dir ara`:
  **ok:true، ۰ خطا و ۰ هشدار** (توکن‌ها، فونت self-host، `dir=rtl`، تک `h1`، Organization+Product+FAQPage+
  Breadcrumb، `prefers-reduced-motion`، `:focus-visible`، هدرهای `vercel.json`). لینک‌ها:
  `node ara/scripts/check.mjs` → ۱۰ صفحه، ۴۴۵ لینک بدون خطا، سنگین‌ترین تصویر ۱۳۱KB.
  بودجه: JS ۸۴KB gz (≤۹۰) · CSS ۱۱KB gz (≤۳۵) · بدون فونت ریموت · بدون `href="#"`.
  سه‌بعدی: دو صحنهٔ scroll-driven (هیرو + استوری morph) با WebGL سبک و fallback عکس، لایهٔ
  لوک‌بوک با perspective، گالری محصول با دکمهٔ «نمای سه‌بعدی» (mount تنها با رضایت کاربر).
  سبد پایدار در localStorage با mirror سیاست‌های قیمت‌گذاری (پله‌ای ۵/۱۰٪، کد SALAM10، ارسال).
  **سقف تولید تصویر (۱۰/۲۱):** ۱۰ عکس محصول ساخته و به webp با ۳ اندازه + کراپ top/hem تبدیل شد؛
  لوک‌بوک/پشت‌صحنه از کراپ صادقانه همان‌هاست (کپشن منطبق)؛ دو محصول tee حذف شدند (باز در open_findings).
  **Lighthouse در sandbox قابل اجرا نیست** (کروم نصب نیست)؛ گیت Performance با بودجه‌های بایتی
  مستند شده و گیت‌های A11y/BP/SEO با storefront-check سبزند. پیش‌نمایش: vite preview روی پورت ۴۱۷۳.
  **استقرار:** `create_deployment` با git_source از شاخهٔ `arena/2651c64b-megaskillclaude` →
  `dpl_8JoZfBWJUyUUoEKzhPUvevXpx1NY`، target=production، **READY/PROMOTED در ۱۶٫۵ ثانیه**،
  aliasها `ara-store-fj-cod.vercel.app` و `ara-store-git-arena-...`؛ هدرهای `vercel.json` در routes
  اعمال شدند. **بند باز:** `ssoProtection=all_except_custom_domains` روی پروژه است (تنظیم تیم/پروژه
  که connector توانایی تغییرش را ندارد)؛ بدون custom domain، دامنه دیوار ورود Vercel نشان می‌دهد —
  تا غیرفعال‌شدنش در داشبورد، `status` سایت `in-repo` می‌ماند.
- **۲۰۲۶-۱۲-۲۰ (تکمیل ARA — تصاویر و دامنه)** — سقف تولید تصویر در نوبت دوم باز شد: ۱۰ تصویر
  باقی‌مانده (تی‌شرت گرافیک مینیمال، یقه‌گرد سرمه‌ای، شش قاب لوک‌بوک، پشت‌صحنهٔ بسته‌بندی، هیرو)
  ساخته و پردازش شد؛ کاتالوگ به **۱۲ محصول (۴/۴/۴)** بازگشت و کپشن‌های لوک‌بوک/درباره به متن
  اصلی ویرایشی بازگردانده شد (منطبق بر عکس‌های جدید). دامنهٔ تخصیص‌یافته و عمومی پروژه
  **`ara-store-sigma.vercel.app`** است (دامنهٔ fj-cod سوی SSO پوشانده می‌شود؛ apex تخصیص نیافته) —
  `site.json`، `sitemap` و `robots` به آن تنظیم شد. گیت تازه: **ok:true، ۰ خطا/۰ هشدار،
  ۴۴۹ لینک، سنگین‌ترین تصویر ۱۰۲KB**؛ status سایت در sites.json به `live` تغییر کرد.
  **استقرار نهایی:** `dpl_535LBZXg7Zf6PNJ85p1w5SctHUCJ` از کامیت `fe1840fb` — READY/PROMOTED
  در ۱۵٫۷ ثانیه، alias `ara-store-sigma.vercel.app` اعمال شد؛ باگ «کد محصول» (کاراکتر کنترلی
  به‌جای رقم فارسی) در همین کامیت تعمیر و زنده‌سازی شد. راستی‌آزمایی زنده با fetch_page:
  ۱۲ محصول، کپشن‌های اصلی لوک‌بوک، کد فارسی `۳۱۸۱۵۱۶۱۴۹`، canonical/og روی دامنهٔ sigma.
- **۲۰۲۶-۱۲-۲۰ (بازطراحی تصاویر به سفارش کاربر — مانکن زنانه)** — همهٔ عکس‌ها باید به
  «کراپ تن مانکن زنانه بدون نمایش صورت، بافت لاکچری» تغییر کنند (سقف ۱۰ تصویر در هر نوبت).
  نوبت اول انجام شد: **هیرو + ۹ محصول** با پرامپت جدید (فریم گردن‌به‌پایین، مرکز کامل قاب،
  نور مرجانی، بافت پارچهٔ واقعی) تولید و جایگزین شد؛ altهای «مانکن نامرئی» ← «مانکن زنانه».
  **مرکزچینی هیرو تعمیر شد:** علت برش، برخورد `max-height:72svh` با `aspect-ratio:4/5` بود —
  با `width: min(560px,100%,calc(72svh*0.8))` نسبت همیشه ۴:۵ می‌ماند و عکس بدون برش کامل وسط می‌نشیند.
  استقرار `dpl_GPBcyRB7C9aJHo7z2Fe3VtdiPegU` از `174e30cf` — READY/PROMOTED در ۱۶ ثانیه.
  **باقی‌مانده (نوبت بعد، ۱۰ تصویر):** تی‌شرت‌های `tee-ostin-blond/tee-geometrik/tee-yge-gard`
  + شش قاب لوک‌بوک + تصویر درباره؛ سپس کپشن‌ها و altهای باقی‌مانده + استقرار کامل.
