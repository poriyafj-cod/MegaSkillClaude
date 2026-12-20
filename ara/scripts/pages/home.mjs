// Home page — fixed section order per storefronts/design-system/pages/home.md
import {
  site, products, fa, money, bySlug, inCat, onSale, fresh, featured, minPrice,
  icons, productCard, priceHtml, faqBlock,
} from '../lib/layout.mjs';

const heroFallback = bySlug('crop-nimesh-ab');

const hero = () => `
<section class="hero" data-scene="hero" aria-labelledby="hero-title">
  <div class="hero-visual">
    <img class="scene-fallback" src="/img/hero/hero-crop-1080.webp" alt="کراپ‌تاپ نیمه‌شب مشکی، محصول قهرمان آرا" width="1080" height="1350" fetchpriority="high" decoding="async" onerror="this.classList.add('img-failed')">
    <canvas class="scene-canvas" data-hero-canvas aria-hidden="true"></canvas>
    <button type="button" class="spin-hint" data-spin-hint>${icons.spin3d}<span>بچرخان</span></button>
  </div>
  <div class="hero-copy" data-parallax="0.06">
    <p class="kicker">${site.category_fa}</p>
    <h1 id="hero-title">کراپ و تاپ زنانه، <em>اندازهٔ واقعی تو</em></h1>
    <p class="lead">پارچهٔ نرم، دوخت تمیز و سایزبندی صادقانه؛ از تاپ سادهٔ روزمره تا کراپ جسور مهمانی. ارسال رایگان بالای ${money(site.commerce.freeShipThreshold)}.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="shop.html">دیدن مجموعه</a>
      <a class="btn btn-ghost" href="product.html#size-guide">راهنمای سایز</a>
    </div>
    <p class="hero-price">شروع قیمت از <b>${money(minPrice())}</b></p>
  </div>
  <div class="scroll-cue" aria-hidden="true"><span></span>اسکرول کن</div>
</section>`;

const trust = () => {
  const items = [
    [icons.truck, 'ارسال رایگان بالای ۱٫۵ میلیون'],
    [icons.return, 'مرجوعی ۷ روزه'],
    [icons.ruler, 'سایز واقعی، جدول سانتی‌متری'],
    [icons.check, 'جنس پنبه‌ای، دوخت تمیز'],
    [icons.phone, 'سفارش تلفنی و تلگرامی'],
    [icons.package, 'بسته‌بندی ساده و امن'],
  ];
  return `
<section class="trust-strip" aria-label="مزایای خرید">
  <ul class="trust-track">
    ${[...items, ...items]
      .map(
        ([ic, t], i) =>
          `<li${i >= items.length ? ' aria-hidden="true"' : ''}>${ic}<span>${t}</span></li>`
      )
      .join('')}
  </ul>
</section>`;
};

const categories = () => {
  const cats = [
    ['shop.html?cat=crop', 'کراپ‌تاپ', inCat('crop').length, 'فرم کوتاه و جسور'],
    ['shop.html?cat=tank', 'تاپ', inCat('tank').length, 'بندهای باریک و یقه‌باز'],
    ['shop.html?cat=tee', 'تی‌شرت', inCat('tee').length, 'پنبهٔ روزمره'],
    ['shop.html?tag=sale', 'تخفیف‌دار', onSale().length, 'قیمت خط‌خوردهٔ واقعی'],
    ['shop.html?tag=new', 'تازه‌رسیده', fresh().length, 'به‌تازگی اضافه شده'],
  ];
  return `
<section class="categories block" aria-labelledby="cats-title">
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <div><p class="kicker">مسیر تصمیم</p><h2 id="cats-title">از کجا شروع کنی؟</h2></div>
      <a class="link-arrow" href="shop.html">همهٔ محصولات ${icons.arrow}</a>
    </div>
    <ul class="cat-grid">
      ${cats
        .map(
          ([href, name, n, note], i) => `<li data-reveal style="--d:${i * 60}ms">
        <a href="${href}">
          <span class="cat-count">${fa(n)}</span>
          <span class="cat-name">${name}</span>
          <span class="cat-note">${note}</span>
        </a>
      </li>`
        )
        .join('')}
    </ul>
  </div>
</section>`;
};

const bestsellers = () => `
<section class="bestsellers block" aria-labelledby="best-title">
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <div><p class="kicker">انتخاب سریع</p><h2 id="best-title">پرفروش‌های آرا</h2></div>
      <a class="link-arrow" href="shop.html">فروشگاه ${icons.arrow}</a>
    </div>
    <ul class="product-grid">
      ${featured().map((p, i) => productCard(p, { eager: i < 4 })).join('')}
    </ul>
  </div>
</section>`;

const story = () => `
<section class="story" data-scene="story" aria-labelledby="story-title">
  <div class="story-sticky wrap">
    <div class="story-visual">
      <img class="scene-fallback" src="/img/look/look-2-1080.webp" alt="سه تاپ تا‌شده روی هم، نمای پارچه" width="1080" height="1350" loading="lazy" decoding="async" onerror="this.classList.add('img-failed')">
      <canvas class="scene-canvas" data-story-canvas aria-hidden="true"></canvas>
      <p class="scene-badge">${icons.spin3d} نمایش زندهٔ سه‌بعدی — با اسکرول بچرخد</p>
    </div>
    <div class="story-copy">
      <p class="kicker">از تاپ تا کراپ</p>
      <h2 id="story-title">سه فرم، یک پارچه</h2>
      <ol class="story-steps">
        <li data-step="0" class="is-active">
          <h3>تاپ سادهٔ روزمره</h3>
          <p>بندهای باریک و آزادی حرکت؛ پایهٔ هر استایل لایه‌ای.</p>
          <a class="link-arrow" href="shop.html?cat=tank">دیدن تاپ‌ها ${icons.arrow}</a>
        </li>
        <li data-step="1">
          <h3>تی‌شرت روزمره</h3>
          <p>پنبهٔ نرم و فرم آزاد؛ برای کلاس، کار و قدم زدن.</p>
          <a class="link-arrow" href="shop.html?cat=tee">دیدن تی‌شرت‌ها ${icons.arrow}</a>
        </li>
        <li data-step="2">
          <h3>کراپ جسور</h3>
          <p>فرم کوتاه‌تر و یقهٔ گرد؛ برای روزهایی که می‌خواهی دیده شوی.</p>
          <a class="link-arrow" href="shop.html?cat=crop">دیدن کراپ‌تاپ‌ها ${icons.arrow}</a>
        </li>
      </ol>
      <div class="story-progress" aria-hidden="true"><i data-story-progress></i></div>
    </div>
  </div>
</section>`;

const LOOKS = [
  ['look-1', 'کراپ موج کوتاه، رنگ مرجانی'],
  ['look-2', 'تاپ بندهای باریک، مشکی'],
  ['look-3', 'بافت شبکه‌ای، از نزدیک'],
  ['look-4', 'آستین بلند، کرم'],
  ['look-5', 'دوخت لبهٔ کرم، از نزدیک'],
  ['look-6', 'پنبهٔ مشکی، جزئیات بافت'],
];

const lookbook = () => `
<section class="lookbook block" aria-labelledby="look-title">
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <div><p class="kicker">لوک‌بوک</p><h2 id="look-title">استایل واقعی، قاب به قاب</h2></div>
      <p class="sec-hint">برای دیدن بیشتر بکشید ←</p>
    </div>
  </div>
  <ul class="look-strip" data-look-strip tabindex="0" aria-label="نمایش تصاویر لوک‌بوک">
    ${LOOKS.map(
      ([file, cap], i) => `<li class="look-card" data-look-card>
      <figure>
        <img src="/img/look/${file}-768.webp" alt="${cap}" width="768" height="960" loading="lazy" decoding="async"
          srcset="/img/look/${file}-480.webp 480w, /img/look/${file}-768.webp 768w, /img/look/${file}-1080.webp 1080w"
          sizes="(min-width:900px) 30vw, 70vw" onerror="this.classList.add('img-failed')">
        <figcaption>${fa(i + 1)}. ${cap}</figcaption>
      </figure>
    </li>`
    ).join('')}
  </ul>
</section>`;

const campaign = () => {
  const end = new Date(site.campaign.endIso);
  const endFa = `${fa(end.getDate())} ${['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'][end.getMonth()]} ${fa(end.getFullYear())}`;
  return `
<section class="campaign block" aria-labelledby="camp-title">
  <div class="wrap camp-grid">
    <div class="camp-copy" data-reveal>
      <p class="kicker">کمپین واقعی با تاریخ پایان</p>
      <h2 id="camp-title">${site.campaign.title}</h2>
      <p class="camp-text">${site.campaign.text}</p>
      <div class="countdown" data-countdown data-end="${site.campaign.endIso}" aria-hidden="true">
        <span class="cd-cell"><b data-cd="d">—</b><i>روز</i></span>
        <span class="cd-cell"><b data-cd="h">—</b><i>ساعت</i></span>
        <span class="cd-cell"><b data-cd="m">—</b><i>دقیقه</i></span>
        <span class="cd-cell"><b data-cd="s">—</b><i>ثانیه</i></span>
      </div>
      <p class="camp-static">پایان کمپین: ${endFa}</p>
      <p class="camp-ended" data-camp-ended hidden>این کمپین پایان یافته است؛ محصولات با قیمت عادی موجودند.</p>
      <a class="btn btn-primary" href="${site.campaign.action_href}">${site.campaign.action_label}</a>
    </div>
    <div class="camp-visual" data-reveal style="--d:80ms">
      <img src="/img/products/crop-mowj-768.webp" alt="کراپ‌تاپ موج کوتاه مرجانی از کمپین کراپ زمسته" width="768" height="960" loading="lazy" decoding="async"
        srcset="/img/products/crop-mowj-480.webp 480w, /img/products/crop-mowj-768.webp 768w, /img/products/crop-mowj-1080.webp 1080w"
        sizes="(min-width:900px) 40vw, 90vw" onerror="this.classList.add('img-failed')">
      <span class="camp-tag">۳ کراپ‌تاپ تخفیف‌دار</span>
    </div>
  </div>
</section>`;
};

const newsletter = () => `
<section class="newsletter block" aria-labelledby="nl-title">
  <div class="wrap nl-inner" data-reveal>
    <div>
      <p class="kicker">خبرنامه</p>
      <h2 id="nl-title">ماهی یک ایمیل، بی‌سر‌صدا</h2>
      <p class="nl-promise">تازه‌رسیدها و راهنمای سایز؛ حداکثر ${fa(12)} ایمیل در سال، بدون تبلیغات طرف سوم.</p>
    </div>
    <form class="nl-form" data-newsletter novalidate>
      <label class="sr-only" for="nl-email">ایمیل</label>
      <input id="nl-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="ایمیل تو" required>
      <button class="btn btn-primary" type="submit">عضویت</button>
      <p class="form-note">عضویت با ایمیل‌باز (mailto) انجام می‌شود؛ در این نسخهٔ نمونه چیزی ذخیره نمی‌شود.</p>
      <p class="form-msg" data-nl-msg role="status"></p>
    </form>
  </div>
</section>`;

export function home() {
  return `
${hero()}
${trust()}
${categories()}
${bestsellers()}
${story()}
${lookbook()}
${campaign()}
${newsletter()}
`;
}

export const homeMeta = {
  file: 'index.html',
  title: `${site.brand_fa} | کراپ و تاپ زنانه، اندازهٔ واقعی تو`,
  desc: 'آرا فروشگاه کراپ‌تاپ و تاپ زنانه با سایزبندی صادقانه، ارسال رایگان بالای ۱٬۵۰۰٬۰۰۰ تومان و مرجوعی ۷ روزه؛ نمایش سه‌بعدی محصول با اسکرول.',
  nav: 'index.html',
  jsonld: [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'ARA',
      alternateName: 'آرا',
      url: site.url + '/',
      logo: site.url + '/favicon.svg',
      image: site.url + '/img/og.jpg',
      description: 'فروشگاه کراپ‌تاپ و تاپ زنانه؛ سایزبندی واقعی، ارسال و مرجوعی شفاف.',
      email: site.contact.email,
      telephone: site.contact.phone_href,
      areaServed: { '@type': 'Country', name: 'Iran' },
      knowsLanguage: 'fa',
    },
  ],
  body: home(),
};
