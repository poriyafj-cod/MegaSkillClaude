# مصطفی — MOSTAFA

پورتفولیوی مدلینگ، ساخته‌شده روی قرارداد `storefronts/design-system/MASTER.md`؛ استاتیک، بدون بیلد.

```bash
cd mostafa
npm install            # فقط jsdom برای تست‌ها
npm run dev            # http://localhost:4173
npm test               # گیت ایستا + اسموک jsdom
```

صفحه‌ها: `index` · `portfolio` · `about` · `contact` · `shipping` · `returns` · `privacy` · `terms` · `404`.

## سه‌بعدی (و چرا)
| لایه | چه چیزی | بودجه / خاموش‌شدن |
|---|---|---|
| WebGL | `assets/js/3d.js` — میدان نقطه‌ای شبانه با موج آرام و واکنش به موس | بدون کتابخانه؛ با `prefers-reduced-motion`، `saveData`، نبود WebGL یا خارج از کادر (`IntersectionObserver`) اجرا نمی‌شود |
| CSS 3D | کاورفلوی شش‌قابی پورتفولیو (فلش، کیبورد، سوایپ، نقطه‌ها) | بدون JS: شبکهٔ `cf-fallback` |
| پارالاکس | تیلت کارت هیرو (`transform-style: preserve-3d`) | روی `hover:none` و reduced-motion خاموش |

## داده‌ها و صداقت
- تمام تصاویر از یک عکس ورودی برش خورده‌اند؛ هیچ چهرهٔ ساختگی یا تصویر بیرونی نیست.
- آمار (قد/سایز/سابقه) محتوای پروفایل است که صاحب سایت باید تأیید کند؛ هیچ عدد فروش یا نظر جعلی وجود ندارد.
- فرم رزرو بک‌اند ندارد: اگر `data-endpoint` تنظیم شود به آن POST می‌کند، وگرنه درخواست را با ایمیل خودِ کاربر می‌فرستد.

## عکس‌ها
`assets/img/hero/mostafa-hero.webp` (۴:۵) · `assets/img/gallery/*` (برش‌های ۱:۱، ۱۶:۹، ۳:۴، ۴:۵) · `assets/img/brand/mostafa-og.jpg` (۱۲۰۰×۶۳۰).
