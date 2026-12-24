# جریان پروژهٔ تولدیار (`birthday-crm/`)

## آخرین به‌روزرسانی
۱۴۰۵/۱۰/۰۳ (۲۰۲۶-۱۲-۲۴) — انتشار زنده روی Vercel: **https://tavalodyar.vercel.app** (پروژهٔ `tavalodyar`، تیم `fj-cod`).

## وضعیت مبتنی بر شواهد
- ✅ **انتشار زنده:** استقرار `dpl_3VK2tPGeWQirXyyfW379F5pwvQvB` از کامیت `6fc5305` روی شاخهٔ `arena/bfdece2a-megaskillclaude` با `ready_state=READY` و `aliasAssigned=true`؛ بارگذاری واقعی `https://tavalodyar.vercel.app/`، `manifest.webmanifest` و `sw.js` تأیید شد.
- ✅ **تست ایستا:** `node --test birthday-crm/tests/*.test.mjs` → ۱۶/۱۶ pass (تبدیل شمسی↔میلادی برای ۳۶۶ روز در برابر ICU، محاسبهٔ روز تا تولد، سال کبیسه، کد یکتا، قالب پیام، لینک پیامک/واتساپ، اعتبارسنجی مشتری و پشتیبان، قرارداد PWA و DOM ids).
- ✅ **نحو:** `node --check` روی `app.js`، `data.js`، `sw.js` بدون خطا.
- ✅ **دارایی:** فونت محلی Vazirmatn، آیکون SVG/PNG ۱۹۲/۵۱۲/۱۸۰، منیفست RTL و Service Worker آفلاین، بدون درخواست خارجی.
- ⚠ **تأیید نشده:** نصب فیزیکی روی iOS/Android و اعلان پس‌زمینه با اپ بسته (نیازمند سرویس Push/Cron)؛ فعلاً فقط آلارم حین باز‌بودن اپ پشتیبانی می‌شود.

## لاگ جریان
### ۱۴۰۵/۱۰/۰۳ — ساخت نسخهٔ نخست
- فایل‌ها: `index.html`، `styles.css`، `data.js`، `app.js`، `sw.js`، `manifest.webmanifest`، `fonts/`، `icon.*`، `tests/`.
- رفتار: ثبت/ویرایش/حذف و جست‌وجوی مشتری، تاریخ تولد شمسی (پیش‌فرض) یا میلادی، آلارم بنر+اعلان+صدا+لرزش با جلوگیری از تکرار روزانه، یادآوری ۰/۱/۳/۷ روز قبل، ساخت کد تخفیف یکتا، لینک پیامک/واتساپ/کپی، ثبت «ارسال شد»، پشتیبان JSON و کد انتقال بین دستگاه‌ها، مشتریان نمونه و تست آلارم.
- دستور: `node --test birthday-crm/tests/*.test.mjs` → ۱۶ pass.

### ۱۴۰۵/۱۰/۰۳ — انتشار روی Vercel
- پروژهٔ `tavalodyar` (Root Directory: `birthday-crm`) در تیم `fj-cod` ساخته و از شاخهٔ فعلی مستقر شد.
- آدرس production: `https://tavalodyar.vercel.app` · استقرار: `dpl_3VK2tPGeWQirXyyfW379F5pwvQvB` (READY).
- بررسی زنده: صفحه، منیفست و Service Worker با موفقیت بارگذاری شدند.

## کارهای بعدی
1. آلارم پس‌زمینه با Vercel Cron + Web Push (VAPID) برای مواقعی که اپ بسته است.
2. اتصال اختیاری به سرویس پیامک ایران برای ارسال خودکار با تأیید کاربر.
