# MegaSkillClaude Monorepo — دفتر جریان مشترک

> این دفتر فقط تغییرات cross-project (CI، doctor، نقشهٔ پروژه‌ها و قراردادهای مشترک) را نگه می‌دارد. هر محصول دفتر جداگانهٔ خودش را دارد. آخرین به‌روزرسانی: **۲۰۲۶-۱۲-۱۵**.

## ۱) وضعیت مشترک
- ۱۳ پروژه/زیرپروژهٔ مدیریت‌شده (به‌علاوهٔ خود مخزن)؛ دفتر هرکدام در جدول `README.md` و دستور توسعهٔ هرکدام در [`docs/directives/`](docs/directives/README.md) است.
- `node scripts/doctor.mjs <id>` مرجع فرمان‌های دقیق هر پروژه است؛ `--list` فهرست کامل را نشان می‌دهد.
- Router canonical: **۶٬۰۸۶** مهارت = ۳٬۰۰۰ core + ۹ پروژه + ۳٬۰۷۷ GitHub؛ **۵٬۸۰۵ routable**، **۲۸۱ incomplete** و **۳۰٬۴۱۳ trigger** (پک ۶۶تایی `wondelai/skills` اضافه شد).
- **Storefront Studio** (`storefronts/`) اضافه شد: سیستم طراحی canonical سایت فروشگاهی + گیت ایستا + پروفایل NAFAS/NIGHTLAB/LIFESTAR؛ شناسهٔ doctor: `storefronts`.
- CI شامل typecheck/build/test، health، skill sync، PWA، دارایی‌های برند و typecheck زیرپروژهٔ Motion است.

## ۲) اصلاحات بین‌پروژه‌ای

**باگ «سبز کاذب» در doctor پیدا و اصلاح شد.** اجرای اولیه نشان داد `common-tests` در ۰٫۰ ثانیه سبز می‌شد: parser سادهٔ `split(' ')` کوتیشن‌های `-p "test_*.py"` را به آرگومان واقعی منتقل نمی‌کرد و Python بدون کشف تست، exit 0 می‌داد.
- parser امنِ بدون shell جایگزین شد؛ آرگومان‌های quoted/escaped درست شکافته می‌شوند و فقط stepهای صریحاً shell از `bash -c` استفاده می‌کنند.
- regression در `tests/doctor.test.mjs` و CI افزوده شد؛ اجرای واقعی اکنون شمار تست کشف‌شده را بررسی می‌کند.
- **۵۶ تست ریشه** و `sync_skill_library.py --check` با صفر اختلاف سبز هستند.
- شمارنده‌های قدیمی مهارت در READMEها همگام شدند؛ snapshot تاریخی ۲٬۹۸۰ فقط با برچسب تاریخ خود باقی مانده است.
- `/build/` به `.gitignore` افزوده شد تا screenshot و رندرهای validation وارد commit نشوند.

## ۳) راستی‌آزمایی نهایی این نوبت

اجرای full doctor در همین محیط با دسترسی صریح به Deno، pytest و Chromium:

```bash
PATH="/tmp/arena-deno/node_modules/.bin:$PATH" \
PYTHONPATH=/tmp/arena-pytest \
CHROMIUM_PATH=/tmp/chromium \
LD_LIBRARY_PATH=/tmp/al2023/lib \
node scripts/doctor.mjs --json
```

**نتیجه: ۱۳ پروژه/دامنه، ۳۸ از ۳۸ مرحله PASS، صفر fail/skip/warn در doctor، ۹۱٫۲ ثانیه.** سه skip داخل خود pytest متعلق به آزمون‌های artifact تاریخی مهارت‌ها هستند و مستند/انتظاری‌اند؛ این‌ها stepهای skipشدهٔ doctor نیستند.
- CHAM: typecheck، ۳۳ تست Vitest، build و E2E واقعی با Chromium؛ **۱۹/۱۹** مرحله، بدون خطای console.
- Orchestrator: قرارداد سبز، **۱۶ pytest pass + ۳ skip مستند**، `deno check` سبز و تست gateway جداگانه **۷/۷** با Deno 2.9.6.
- کنسول موبایل: browser smoke با Chromium و profile شبیه iPhone 13؛ عرض ۳۹۰ CSS px بدون overflow، ۱۳ کارت پروژه، ایندکس ۵٬۷۳۸تایی، ۹ نتیجهٔ `logo`، جزئیات باز/بسته، Service Worker و shell/index آفلاین؛ صفر خطای page/console.
- Viking Motion: رندر MP4 واقعی **۱۸۰/۱۸۰ فریم**؛ H.264، ۱۰۸۰×۱۹۲۰، ۳۰fps، حدود ۶٫۰۵۹s و ۷۸۲٬۱۵۷ بایت؛ خروجی محلی در `viking-team/motion/out/viking-intro.mp4`.
- مسیرهای `/tmp/arena-deno`، `/tmp/arena-pytest` و Chromium/libraryها ابزارهای موقت همین محیط‌اند، نه وابستگی دائمی مخزن. E2E موبایل/Safari روی iPhone واقعی، live Supabase RLS، Buffer API و deployment واقعی هنوز تأیید نشده‌اند.

## ۴) کارهای باز مشترک
- [ ] پس از CI، jobهای doctor، regression parser و `viking-motion` را در GitHub Actions تأیید کن.
- [ ] برای کارهای staging/live از backup، حساب آزمایشی و secret manager استفاده کن؛ نتیجه را در دفتر همان محصول ثبت کن.
- [ ] اگر فهرست پروژه/command عوض شد، `README.md`, `docs/directives/README.md`, `scripts/doctor.mjs` و `tests/test_project_documentation.py` را در همان تغییر هماهنگ نگه دار.
- [ ] Safari/iPhone فیزیکی و سرویس‌های زنده را جداگانه آزمایش کن؛ شبیه‌سازی Chromium معادل تأیید iOS یا RLS نیست.

## ۵) لاگ جریان (افزایشی)
- **۲۰۲۶-۱۱-۰۶ (Storefront Studio)** — استاندارد مشترک طراحی فروشگاه‌ها ساخته شد: `storefronts/design-system/MASTER.md`
  (هفت ستون، توکن برند، تایپوگرافی فارسی، ۱۷ کامپوننت، بودجهٔ کارایی، DoD)، چهار قرارداد صفحه، `motion-3d.md`،
  هفت گیت انتشار، `sites.json` با پروفایل NAFAS/NIGHTLAB/LIFESTAR (از صفحات واقعی زنده) و CHAM،
  موتور بررسی `storefronts/scripts/storefront-check.mjs` + تست fixture، و مهارت `storefront-design-system` در router.
  شمارنده‌های router/README/PWA به ۶٬۰۲۰ / ۵٬۷۳۹ / ۳۰٬۰۸۶ هم‌گام شدند و `storefronts` به doctor، جدول پروژه‌ها،
  directive 13 و کارت‌های کنسول آیفون اضافه شد. نتیجهٔ واقعی: doctor `storefronts` و `repo` سبز، ۶۶ تست ریشه سبز.
  محدودیت: سه سایت زنده در این مخزن کلون نیستند؛ گیت/Lighthouse/تجربهٔ موبایلشان تأییدنشده است.
- **۲۰۲۶-۱۰-۱۴** — فرمان‌ها و test discovery در doctor اصلاح شدند؛ regression parser به CI اضافه شد؛ root ۵۶ تست سبز؛ router canonical به اعداد جاری همگام شد.
- **۲۰۲۶-۱۰-۱۴ (full validation)** — ابزارهای موقت pytest/Deno/Chromium در دسترس قرار گرفتند؛ full doctor برای هر ۱۳ دامنه و ۳۸ مرحله سبز شد؛ CHAM E2E دوباره ۱۹/۱۹ پاس شد، Orchestrator Deno ۷/۷، PWA موبایل در حالت online/offline smoke شد و Motion MP4 واقعی رندر/با ffprobe بررسی شد. محدودیت Safari واقعی و backend/deployment زنده همچنان باز است.
- **۲۰۲۶-۱۲-۱۵ (پک مهارت wondelai/skills)** — ۶۶ مهارت MIT از `wondelai/skills` وارد کتابخانه شد (مسیر `library/github-skills/`، `INDEX.json`، هر دو نسخهٔ router و پلاگین از طریق `sync_skill_library.py`). شمارنده‌ها به ۶٬۰۸۶ / ۵٬۸۰۵ / ۳۰٬۴۱۳ هم‌گام شدند؛ ایندکس PWA بازتولید و fingerprint عوض شد. خروجی واقعی: `sync --check` صفر diff، ۷۰ تست ریشه سبز، تست‌های PSK ۴۷/۴۷ با accuracy ۹۵٪ top-1 و golden سالم، `mobile --check` سبز. محدودیت: بازبینی انسانی محتوای هر ۶۶ مهارت و اجرای اسکریپت‌های upstream انجام نشده (پک فقط Markdown دارد).
- **۲۰۲۶-۱۲-۱۵ (نصب wondelai روی Claude و ریپوی مستقل)** — ۶۶ مهارت پک `wondelai/skills` علاوه بر router به‌صورت کپی بایت‌به‌بایت در `.claude/skills/<name>/` نصب شدند (مثل نصب پروژه‌ایِ قبلی؛ ۶۶ پوشه + `mega-skills-router` = ۶۷ مهارت خودکار). `scripts/export_wondelai_repo.py` اضافه شد که ریپوی مستقل ۶۶مهارتی با README/LICENSE می‌سازد و با `--publish OWNER/REPO` منتشر می‌کند. تلاش واقعی برای `gh repo create poriyafj-cod/wondelai-skills` و fork گرفتن از `wondelai/skills` با ۴۰۳ رد شد (توکن GitHub App فقط به MegaSkillClaude دسترسی نوشتن دارد؛ مجوز ساخت ریپو ندارد). پس ریپوی شخصی روی GitHub ساخته نشد؛ خروجی آماده در `build/wondelai-skills-repo` است و دو تست جدید (کپی‌بودن `.claude/skills` و ساخت ریپوی مستقل) سبز شدند.
- **۲۰۲۶-۱۲-۱۵ (انتشار روی GitHub)** — توکن GitHub App همین سشن دوباره بررسی شد: `POST /user/repos` و `POST /repos/wondelai/skills/forks` هر دو ۴۰۳ `Resource not accessible by integration` (مجوز نوشتن فقط روی `MegaSkillClaude`). بنابراین ریپوی جداگانهٔ `poriyafj-cod/wondelai-skills` ساخته نشد؛ به‌جایش دو انتشار واقعی انجام شد: (۱) **PR #6** از شاخهٔ `arena/5b84683e-megaskillclaude` به `main` (کامیت‌های `db221073` و `c1a7db25`؛ ۱۵۰۷ فایل، MERGEABLE؛ هر ۱۳ job اکشن‌ها سبز، تنها status قرمز Vercel است که مال پروژهٔ `mostafa-model` با Root Directory ناموجود `mostafa` است و از ۲۰۲۶-۱۱-۱۱ روی `main` هم قرمز بوده)، و (۲) شاخهٔ orphan و مستقل **`wondelai-skills`** (کامیت ریشه `7ee37157`، ۴۹۳ فایل، ۶۹ ورودی = ۶۶ مهارت + README + LICENSE + `_licenses/`) که با `git clone --branch wondelai-skills` یک ریپوی کامل ۶۶مهارتی می‌دهد و بعداً با یک `git push` به ریپوی خالی ساخته‌شده توسط کاربر تبدیل به ریپوی جدا می‌شود. کانکتور Vercel در این سشن فعال شد و علت خطای Vercel از `get_deployment` تأیید شد (`NOW_SANDBOX_WORKER_ROOTDIR_NOT_EXIST`). این ورودی فقط مستندات است و کد/تست تغییر نکرد.
