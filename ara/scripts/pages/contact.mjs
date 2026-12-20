// Contact page — real channels (marked sample), honest mailto form, order summary island, FAQ.
import { site, fa, money, icons, faqBlock } from '../lib/layout.mjs';

const body = () => `
<section class="contact-head block-sm">
  <div class="wrap">
    <nav class="crumbs" aria-label="مسیر"><a href="index.html">خانه</a> <span aria-hidden="true">/</span> <span>تماس</span></nav>
    <h1>تماس، سفارش و پیگیری</h1>
    <p class="shop-lead">سه کانال زیر نمونه‌اند؛ در انتشار واقعی با اطلاعات برند جایگزین می‌شوند. پاسخ‌دهی: ${site.contact.hours}.</p>
  </div>
</section>

<section class="contact-channels block-sm" aria-label="کانال‌های تماس">
  <div class="wrap chan-grid">
    <a class="chan-card" href="tel:${site.contact.phone_href}" data-reveal>
      ${icons.phone}<h2>تلفن</h2><p>${site.contact.phone_display}</p><span class="chan-go">تماس بگیر</span>
    </a>
    <div class="chan-card" data-reveal style="--d:60ms">
      ${icons.arrow}<h2>تلگرام</h2><p>${site.contact.telegram}</p><span class="chan-go">جست‌وجو در تلگرام</span>
    </div>
    <a class="chan-card" href="mailto:${site.contact.email}" data-reveal style="--d:120ms">
      ${icons.package}<h2>ایمیل</h2><p>${site.contact.email}</p><span class="chan-go">ارسال ایمیل</span>
    </a>
  </div>
</section>

<section class="order-box block-sm" id="order" aria-labelledby="order-title">
  <div class="wrap two-col">
    <div data-reveal>
      <p class="kicker">مسیر واقعی خرید</p>
      <h2 id="order-title">ثبت سفارش</h2>
      <ol class="order-steps">
        <li>محصولات را به سبد اضافه کن (سبد بعد از رفرش می‌ماند).</li>
        <li>«خلاصهٔ سفارش» را از سمت چپ کپی کن.</li>
        <li>با تلفن یا تلگرام نمونهٔ بالا تماس بگیر و کد سفارش را بفرست.</li>
        <li>پس از تأیید موجودی، پرداخت کارت به کارت و ارسال انجام می‌شود.</li>
      </ol>
      <p class="f-note">این سایت نمونه است؛ سفارشی ثبت یا پرداختی واقع نمی‌شود.</p>
    </div>
    <div class="order-summary" id="order-summary" data-order-root data-reveal style="--d:80ms">
      <p class="empty-order">هنوز چیزی در سبد نیست — از <a href="shop.html">فروشگاه</a> شروع کن.</p>
    </div>
  </div>
</section>

<section class="contact-form block-sm" aria-labelledby="cf-title">
  <div class="wrap two-col">
    <div data-reveal>
      <p class="kicker">فرم</p>
      <h2 id="cf-title">پیام بگذار</h2>
      <p>این فرم با <b>ایمیل‌باز (mailto)</b> کار می‌کند: با زدن «ساخت پیام»، برنامهٔ ایمیل تو باز می‌شود و پیام همراه با پاسخ به ${site.contact.email} ارسال می‌گردد. چیزی در سایت ذخیره نمی‌شود.</p>
      <ul class="cf-facts">
        <li>${icons.check} پاسخ‌دهی: ${site.contact.hours}</li>
        <li>${icons.check} موضوع: سفارش، سایز، مرجوعی یا پیشنهاد</li>
        <li>${icons.check} بدون عضویت اجباری و بدون اسپم</li>
      </ul>
    </div>
    <form class="form-card" data-contact-form novalidate data-reveal style="--d:80ms">
      <div class="field">
        <label for="c-name">نام</label>
        <input id="c-name" name="name" type="text" autocomplete="name" required placeholder="نام و نام خانوادگی">
        <p class="field-err" data-err-for="name" hidden>لطفاً نامت را بنویس.</p>
      </div>
      <div class="field">
        <label for="c-contact">راه تماس (تلفن یا ایمیل)</label>
        <input id="c-contact" name="contact" type="text" inputmode="text" autocomplete="tel" required placeholder="۰۹… یا email@…">
        <p class="field-err" data-err-for="contact" hidden>یک راه تماس معتبر بنویس (حداقل ۷ نویسه).</p>
      </div>
      <div class="field">
        <label for="c-topic">موضوع</label>
        <select id="c-topic" name="topic" required>
          <option value="">انتخاب کن</option>
          <option>سفارش و موجودی</option>
          <option>راهنمای سایز</option>
          <option>مرجوعی و تعویض</option>
          <option>پیشنهاد و انتقاد</option>
        </select>
        <p class="field-err" data-err-for="topic" hidden>یک موضوع انتخاب کن.</p>
      </div>
      <div class="field">
        <label for="c-msg">پیام</label>
        <textarea id="c-msg" name="message" rows="4" required placeholder="مثلاً: موجودی سایز M کراپ نیمه‌شب؟"></textarea>
        <p class="field-err" data-err-for="message" hidden>متن پیام را کامل کن (حداقل ۱۰ نویسه).</p>
      </div>
      <button class="btn btn-primary btn-block" type="submit">ساخت پیام در ایمیل‌باز</button>
      <p class="form-msg" data-contact-msg role="status"></p>
    </form>
  </div>
</section>

${faqBlock(
  [
    ['سفارشم چه زمانی تأیید می‌شود؟', `در ساعات پاسخ‌دهی (${site.contact.hours}) معمولاً کمتر از ۲ ساعت؛ خارج از ساعت، روز کاری بعد.`],
    ['پرداخت چطور انجام می‌شود؟', 'پس از تأیید موجودی و ارسال شماره کارت؛ بدون درگاه آنلاین و بدون پیش‌پرداخت.'],
    ['برای پیگیری سفارش چه بگویم؟', 'کد سفارش (همان خلاصهٔ سبد) را همراه نام بفرستید.'],
    ['امکان دیدن حضوری محصول نیست؟', 'این نمونه فروشگاه حضوری ندارد؛ جدول اندازه و عکس‌های محصول مبنا هستند.'],
  ],
  { title: 'پرسش‌های تماس و سفارش', id: 'contact-faq' }
)}
`;

export const contactMeta = {
  file: 'contact.html',
  title: 'تماس با آرا | سفارش و پیگیری',
  desc: 'تماس تلفنی، تلگرام و ایمیل نمونهٔ آرا؛ مسیر واقعی ثبت سفارش تلفنی، خلاصهٔ سبد برای کپی و فرم mailto بدون ذخیرهٔ داده.',
  nav: 'contact.html',
  jsonld: [
    {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      mainEntity: {
        '@type': 'Organization',
        name: 'ARA',
        url: site.url + '/',
        email: site.contact.email,
        telephone: site.contact.phone_href,
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: site.contact.phone_href,
          email: site.contact.email,
          contactType: 'customer service',
          availableLanguage: 'fa',
          hoursAvailable: site.contact.hours,
        },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        ['سفارشم چه زمانی تأیید می‌شود؟', `در ساعات پاسخ‌دهی (${site.contact.hours}) معمولاً کمتر از ۲ ساعت.`],
        ['پرداخت چطور انجام می‌شود؟', 'پس از تأیید موجودی، کارت به کارت؛ بدون درگاه آنلاین.'],
        ['برای پیگیری سفارش چه بگویم؟', 'کد سفارش (خلاصهٔ سبد) را همراه نام بفرستید.'],
        ['امکان دیدن حضوری محصول نیست؟', 'خیر؛ جدول اندازه و عکس‌های محصول مبنا هستند.'],
      ].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ],
  body: body(),
};
