// About page — mission → photo → three principles → identity → CTA → sample reviews.
import { site, fa, money, icons, productCard, featured } from '../lib/layout.mjs';

const principles = [
  [icons.ruler, 'سایز صادقانه', 'جدول اندازه در هر صفحهٔ محصول، بر پایهٔ اندازهٔ واقعی پارچه (±۱ سانتی‌متر) — نه حدس.'],
  [icons.return, 'مرجوعی ۷ روزه', 'تا ۷ روز پس از تحویل، به‌شرط پوشیده نشدن؛ روش مرجوعی در صفحهٔ مرجوعی شرح داده شده.'],
  [icons.truck, 'ارسال شفاف', `ارسال رایگان بالای ${money(site.commerce.freeShipThreshold)}؛ زمان تحویل تهران ۲ تا ۴ و شهرستان ۳ تا ۷ روز کاری.`],
];

const reviews = [
  ['سایز M دقیقاً اندازهٔ من بود؛ پارچه بعد از شست‌وشو شل نشد.', 'م. — تهران'],
  ['ارسال دو روزه رسید، بسته‌بندی ساده و تمیز بود.', 'س. — اصفهان'],
  ['رنگ کراپ مرجانی با عکس یکی بود؛ راهنمای سایز کمک کرد.', 'ن. — شیراز'],
];

const body = () => `
<section class="about-hero block-sm">
  <div class="wrap two-col">
    <div data-reveal>
      <p class="kicker">دربارهٔ آرا</p>
      <h1>کمدِ تو را با تعدادِ کمتر، درست‌تر می‌چینیم</h1>
      <p class="lead">آرا یک فروشگاه نمونهٔ کراپ و تاپ زنانه است: پارچهٔ پنبه‌ای، دوخت تمیز، جدول اندازهٔ صادقانه و مسیر سفارش بدون درگاه پیچیده.</p>
      <a class="btn btn-primary" href="shop.html">دیدن محصولات</a>
    </div>
    <figure class="about-photo" data-reveal style="--d:80ms" data-parallax="0.05">
      <img src="/img/look/about-768.webp" alt="میز بسته‌بندی آرا: تاپ‌های تا‌شده کرم و مشکی کنار جعبه‌های کرافت زیر نور مرجانی" width="768" height="960" loading="lazy" decoding="async"
        srcset="/img/look/about-480.webp 480w, /img/look/about-768.webp 768w, /img/look/about-1080.webp 1080w"
        sizes="(min-width:900px) 45vw, 92vw" onerror="this.classList.add('img-failed')">
      <figcaption>پشت صحنهٔ بسته‌بندی سفارش‌ها — عکس نمونه</figcaption>
    </figure>
  </div>
</section>

<section class="principles block-sm" aria-labelledby="pr-title">
  <div class="wrap">
    <div class="sec-head" data-reveal><div><p class="kicker">سه اصل کاری</p><h2 id="pr-title">با عدد و شرط، نه با شعار</h2></div></div>
    <ul class="prin-grid">
      ${principles
        .map(
          ([ic, t, d], i) => `<li data-reveal style="--d:${i * 60}ms">${ic}<h3>${t}</h3><p>${d}</p></li>`
        )
        .join('')}
    </ul>
  </div>
</section>

<section class="identity block-sm" aria-labelledby="id-title">
  <div class="wrap id-card" data-reveal>
    <div>
      <p class="kicker">هویت</p>
      <h2 id="id-title">آرا کیست؟</h2>
      <p>${site.brand_fa} (${site.brand}) — فروشگاه نمونهٔ ${site.category_fa}. سفارش تلفنی و تلگرامی، پرداخت کارت به کارت پس از تأیید، بدون درگاه آنلاین.</p>
      <p class="id-contact">${icons.phone} <a href="tel:${site.contact.phone_href}">${site.contact.phone_display}</a> · ${site.contact.hours}</p>
      <p class="f-note">${site.contact.sample_note}</p>
    </div>
    <div class="id-actions">
      <a class="btn btn-primary" href="contact.html">تماس و ثبت سفارش</a>
      <a class="btn btn-ghost" href="shipping.html">شرایط ارسال</a>
    </div>
  </div>
</section>

<section class="reviews block-sm" aria-labelledby="rv-title">
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <div><p class="kicker">بخش نمونه</p><h2 id="rv-title">نظرها <span class="tag-sample">نمونه</span></h2></div>
      <p class="sec-hint">${site.review_sample_note}</p>
    </div>
    <ul class="review-grid">
      ${reviews
        .map(
          ([text, who], i) => `<li data-reveal style="--d:${i * 60}ms">
        <p class="rv-stars" aria-label="۵ از ۵ (نمونه)">${icons.star.repeat(5)}</p>
        <blockquote>«${text}»</blockquote>
        <p class="rv-who">${who} <span class="tag-sample">نمونه</span></p>
      </li>`
        )
        .join('')}
    </ul>
  </div>
</section>

<section class="block-sm">
  <div class="wrap">
    <div class="sec-head" data-reveal><div><p class="kicker">شروع کن</p><h2>پرفروش‌های نمونه</h2></div></div>
    <ul class="product-grid">${featured().slice(0, 4).map((p) => productCard(p)).join('')}</ul>
  </div>
</section>
`;

export const aboutMeta = {
  file: 'about.html',
  title: 'دربارهٔ آرا | کراپ و تاپ زنانه',
  desc: 'آرا، فروشگاه نمونهٔ کراپ و تاپ زنانه؛ سایز صادقانه با جدول سانتی‌متری، مرجوعی ۷ روزه و ارسال شفاف به سراسر ایران.',
  nav: 'about.html',
  jsonld: [
    {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      mainEntity: {
        '@type': 'Organization',
        name: 'ARA',
        alternateName: 'آرا',
        url: site.url + '/',
        logo: site.url + '/favicon.svg',
        email: site.contact.email,
        telephone: site.contact.phone_href,
        description: 'فروشگاه نمونهٔ کراپ‌تاپ و تاپ زنانه با سایزبندی صادقانه و مرجوعی ۷ روزه.',
      },
    },
  ],
  body: body(),
};
