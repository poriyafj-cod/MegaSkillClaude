# مسیریاب و کتابخانهٔ مهارت‌ها — دفتر جریان پروژه

> توضیح زندهٔ پروژه؛ هر دور کاری همین‌جا اضافه می‌شود. آخرین به‌روزرسانی: **۲۰۲۶-۱۲-۱۵**.

## ۱) پروژه در یک نگاه
- **سه نمای یک چیز:** `.claude/skills/mega-skills-router/` (منبع canonical برای Claude Code)،
  `plugins/mega-skills-router/` (پلاگین قابل‌نصب)، `library/` (کتابخانهٔ مهارت‌های گیت‌هابی)
- **ابزارها:** `scripts/sync_skill_library.py` (هم‌گام‌سازی + `--check`)،
  `scripts/verify_skills.py` (هش SHA-256)، `scripts/repo_health_check.sh`
- **مصرف‌کنندهٔ دیگر:** `mobile/build-index.py` از `triggers.json` همین مسیریاب ایندکس می‌سازد

## ۲) دستور دقیق این پروژه
```bash
python3 scripts/sync_skill_library.py --check   # از ریشه: صفر فایل متفاوت؟
python3 -m unittest discover -s tests -p "test_*.py"
python3 scripts/verify_skills.py --strict       # گزارشی
node scripts/doctor.mjs router                  # هر سه با هم
```

## ۳) وضعیت تأییدشده (۲۰۲۶-۱۰-۱۴)
| بررسی | نتیجه |
|---|---|
| `sync_skill_library.py --check` | ✅ «۰ فایل متفاوت» — سه نما هم‌گام‌اند |
| تست‌های ریشه (شامل مسیریاب) | ✅ **۵۶/۵۶** (یکی از آن‌ها: idempotent بودن تولید و دست‌نخورده‌ماندن فایل‌های ناشناخته) |
| شمار canonical فعلی | ✅ **6,086 کل / 5,805 قابل‌مسیریابی / 281 ناقص**؛ شامل 3,000 هسته، 9 مهارت پروژه و 3,077 مهارت GitHub؛ 30,413 trigger |
| `verify_skills.py` | ✅ اجرا شد (گزارشی) |
| ارجاع‌های شکسته در پلاگین | ✅ هیچ (اسکریپت audit مسیرها را بررسی کرد؛ تک‌موردهای `library/github-skills/archify/package.json`
  به `library/github-skills/scripts/*.mjs` ارجاع می‌دهند که در این چک‌اوت نیست — پایین را ببینید) |

## ۴) این دور چه دیده شد
- **یافتهٔ نیازمند پیگیری (نه خطای فعلی):** `library/github-skills/archify/package.json` هشت اسکریپت
  (`test`، `build:*`، `generate:viewer`، `check:release-identity`…) را به
  `library/github-skills/scripts/*.mjs` وصل می‌کند که در این مخزن وجود ندارند. اگر آن پکیج
  هیچ‌وقت اجرا نشود مشکلی نیست، ولی `npm test` داخلش قطعاً شکست می‌خورد. دو راه:
  (الف) اضافه‌کردن آن اسکریپت‌ها، (ب) تبدیل `archify` به «منبع فقط». تا تصمیم، در CI اجرا نمی‌شود.
- هم‌گامی سه‌نمای مهارت‌ها تأیید شد؛ هیچ drift نیست.

## ۵) کارهای باز / پیشنهاد بعدی
- [ ] تعیین تکلیف `archify` (بند ۴) و افزودن یک تست سبک که «هر اسکریپت package.json به فایل موجود اشاره کند»
      برای همهٔ پکیج‌های `library/` و `plugins/` — همان چیزی که این دور دستی پیدا شد.
- [ ] افزودن `verify_skills.py --strict` به‌عنوان گیت (نه گزارش) اگر نرخ drift صفر بماند.
- [ ] مستندکردن این قاعده: تغییر مهارت‌ها فقط از منبع canonical و بعد
      `python3 scripts/sync_skill_library.py` (هرگز ویرایش دستی پلاگین).

## ۶) لاگ جریان (فقط اضافه می‌شود)
- **۲۰۲۶-۱۰-۱۴** — تأیید هم‌گامی (۰ فایل متفاوت)، ۴۹ تست ریشه سبز، شناسایی ارجاع‌های ناقص
  `archify` به‌عنوان بند باز.
- **۲۰۲۶-۱۰-۱۴ (گیت کامل monorepo و اصلاح شمارنده‌ها)** — 56 تست ریشه سبز؛ doctor `router`: sync بدون drift، آزمون‌های Python و verify-skills سبز. ممیزی شمارنده‌ها اختلاف README قدیمی را پیدا کرد: منبع canonical اکنون 6,019 کل / 5,738 routable / 281 incomplete / 30,080 trigger (3,000 core + 8 project + 3,011 GitHub). READMEها، bootstrap metadataهای دو مسیر و regression تست counts هم‌زمان شدند؛ 2,980 فقط snapshot تاریخی 2026-10-04 در README GitHub است.
- **۲۰۲۶-۱۲-۱۵ (پک wondelai/skills)** — ۶۶ مهارت MIT از `wondelai/skills` (کامیت `436074a61568d7805e94607bdedec4a73784a6da`) وارد `library/github-skills/` شد: `SKILL.md` و همهٔ `references/*.md` بدون تغییر، `SOURCE.md` برای هر پوشه، مجوز در `_licenses/wondelai__skills__LICENSE`، ۶۶ ردیف در `INDEX.json` (بدون score ساختگی) و ۳۲۷ trigger در انتهای بلوک GitHub با صفر برخورد. دامنه‌ها: ۳۰ business-sales، ۱۹ web-development، ۱۲ product-design، ۵ graphic-design. سه نام تک‌کلمه‌ای (`contagious`، `microinteractions`، `negotiation`) فقط ۴ trigger دارند (trigger فاصله‌دار تکراری حذف شد). شمارنده‌ها به 6,086 / 5,805 / 30,413 هم‌گام شد؛ `sync --check` صفر diff، `mobile/build-index.py --check` سبز (fingerprint `mega-mobile-v1-69659ea14d7dd3b6`)، ۷۰ تست ریشه سبز (۲ تست جدید برای این پک)، و ۲۰ query مسیریابی نمونه همه به مهارت درست رسیدند. بررسی زنده/بازبینی انسانی همهٔ ۶۶ مهارت انجام نشده؛ ورود فقط روی frontmatter/MIT/الگوی محتوا اعتبارسنجی شد.
- **۲۰۲۶-۱۲-۱۵ (نصب پروژه‌ای wondelai)** — هر ۶۶ مهارت پک wondelai در `.claude/skills/<name>/` کپی شد (همان الگوی نصب پروژه‌ای قبلی) تا در نشست‌های Claude Code این ریپو مستقیم بارگذاری شوند؛ منبع حقیقت در `library/github-skills/` می‌ماند و `test_wondelai_pack_is_installed_in_project_claude_skills` بایت‌ها را برابر نگه می‌دارد. `scripts/export_wondelai_repo.py` ریپوی مستقل ۶۶مهارتی می‌سازد (تست دارد). انتشار GitHub نشد: توکن فقط MegaSkillClaude را می‌نویسد و `createRepository` / `forks` هر دو ۴۰۳ دادند. ۷۰ تست ریشه سبز، `sync --check` صفر diff.
