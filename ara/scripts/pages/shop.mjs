// Shop page — filters/sort are client-side; static HTML ships all products (gate: real content first).
import { site, products, fa, icons, productGrid, faqBlock } from '../lib/layout.mjs';

const SORTS = [
  ['', 'پیش‌فرض (پرفروش)'],
  ['price-asc', 'ارزان‌ترین'],
  ['price-desc', 'گران‌ترین'],
  ['new', 'تازه‌ترین'],
];

const body = () => `
<section class="shop-head block-sm">
  <div class="wrap">
    <nav class="crumbs" aria-label="مسیر"><a href="index.html">خانه</a> <span aria-hidden="true">/</span> <span>فروشگاه</span></nav>
    <h1>فروشگاه کراپ و تاپ زنانه</h1>
    <p class="shop-lead">${fa(products.length)} محصول در سه دستهٔ کراپ‌تاپ، تاپ و تی‌شرت — با جدول اندازهٔ سانتی‌متری در هر صفحهٔ محصول.</p>
  </div>
</section>

<section class="shop-controls" aria-label="فیلتر و مرتب‌سازی">
  <div class="wrap controls-inner">
    <div class="chip-row" role="group" aria-label="دسته‌بندی">
      <button type="button" class="chip is-on" data-filter-cat="" aria-pressed="true">همه</button>
      <button type="button" class="chip" data-filter-cat="crop" aria-pressed="false">کراپ‌تاپ</button>
      <button type="button" class="chip" data-filter-cat="tank" aria-pressed="false">تاپ</button>
      <button type="button" class="chip" data-filter-cat="tee" aria-pressed="false">تی‌شرت</button>
      <button type="button" class="chip chip-sale" data-filter-tag="sale" aria-pressed="false">تخفیف‌دار</button>
      <button type="button" class="chip" data-filter-tag="new" aria-pressed="false">تازه‌رسیده</button>
    </div>
    <div class="sort-box">
      <label for="sort-select">مرتب‌سازی</label>
      <select id="sort-select" data-sort>
        ${SORTS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}
      </select>
    </div>
  </div>
  <div class="wrap"><p class="result-count" data-result-count aria-live="polite">${fa(products.length)} محصول نمایش داده شد</p></div>
</section>

<section class="shop-grid block-sm" aria-label="فهرست محصولات">
  <div class="wrap">
    ${productGrid(products, { eager: true, id: 'shop-grid', live: false })}
    <div class="empty-state" data-empty hidden>
      <p class="empty-title">محصولی با این فیلتر نیست</p>
      <p>فیلتر را بردار یا یکی از پیشنهادهای واقعی زیر را ببین:</p>
      <div class="empty-actions">
        <a class="btn btn-ghost" href="shop.html?cat=crop">کراپ‌تاپ‌ها</a>
        <a class="btn btn-ghost" href="shop.html?tag=sale">تخفیف‌دارها</a>
        <a class="btn btn-ghost" href="shop.html?tag=new">تازه‌رسیده‌ها</a>
        <button type="button" class="btn btn-ghost" data-clear-filter>پاک کردن فیلتر</button>
      </div>
    </div>
  </div>
</section>

<section class="shop-seo block" aria-labelledby="guide-title">
  <div class="wrap two-col">
    <div data-reveal>
      <p class="kicker">راهنمای انتخاب</p>
      <h2 id="guide-title">کدام فرم به تن تو می‌آید؟</h2>
      <ul class="guide-list">
        <li><b>کراپ‌تاپ:</b> قد کوتاه تا بالای کمر؛ برای لایه‌گذاری و استایل جسور.</li>
        <li><b>تاپ:</b> بندهای باریک یا یقهٔ باز؛ برای روزمره و زیر کت.</li>
        <li><b>تی‌شرت:</b> آستین کوتاه یا بلند با فرم آزاد؛ پایهٔ هر کمد.</li>
        <li>بین دو سایز؟ سایز بزرگ‌تر برای فرم آزاد، کوچک‌تر برای فیت.</li>
      </ul>
      <a class="link-arrow" href="product.html#size-guide">جدول کامل اندازه‌ها ${icons.arrow}</a>
    </div>
    <div data-reveal style="--d:80ms">
      ${faqBlock(
        [
          ['سایز‌ها چطور اندازه‌گیری شده؟', 'جدول هر محصول بر پایهٔ اندازهٔ پارچهٔ صاف (±۱ سانتی‌متر) است، نه حدسی.'],
          ['ارسال چند روز طول می‌کشد؟', 'تهران ۲ تا ۴ روز کاری، شهرستان ۳ تا ۷ روز کاری؛ جزئیات در صفحهٔ ارسال.'],
          ['امکان مرجوعی هست؟', 'بله، تا ۷ روز پس از تحویل به‌شرط پوشیده نشدن؛ جزئیات در صفحهٔ مرجوعی.'],
        ],
        { title: 'پرسش‌های پرتکرار خرید', id: 'shop-faq' }
      ).replace('<section class="faq block" aria-labelledby="shop-faq-title" id="shop-faq">', '<div class="faq inline-faq" aria-labelledby="shop-faq-title" id="shop-faq">').replace('</section>', '</div>')}
    </div>
  </div>
</section>
`;

export const shopMeta = {
  file: 'shop.html',
  title: 'فروشگاه کراپ و تاپ زنانه | آرا',
  desc: `${fa(products.length)} مدل کراپ‌تاپ، تاپ و تی‌شرت زنانه با فیلتر دسته، مرتب‌سازی قیمت و جدول اندازهٔ واقعی؛ ارسال رایگان بالای ۱٬۵۰۰٬۰۰۰ تومان.`,
  nav: 'shop.html',
  jsonld: [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'خانه', item: site.url + '/' },
        { '@type': 'ListItem', position: 2, name: 'فروشگاه', item: site.url + '/shop.html' },
      ],
    },
  ],
  body: body(),
};
