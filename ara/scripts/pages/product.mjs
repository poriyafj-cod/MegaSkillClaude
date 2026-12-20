// Product page — static default product in HTML (SEO/no-JS), client swaps on ?p=.
import { site, products, fa, money, bySlug, inCat, discountPct, icons, priceHtml, productCard, faqBlock } from '../lib/layout.mjs';

const p0 = products[0];

const crumbs = (p) => `
<nav class="crumbs" aria-label="مسیر">
  <a href="index.html">خانه</a> <span aria-hidden="true">/</span>
  <a href="shop.html">فروشگاه</a> <span aria-hidden="true">/</span>
  <a href="shop.html?cat=${p.cat}">${p.cat_fa}</a> <span aria-hidden="true">/</span>
  <span>${p.name}</span>
</nav>`;

const thumbs = (p) => {
  const crops = [
    ['', 'نمای کامل'],
    ['top', 'یقه و شانه'],
    ['hem', 'لبه و دوخت'],
  ];
  return crops
    .map(
      ([mod, label], i) => `<button type="button" class="thumb${i === 0 ? ' is-on' : ''}" data-thumb="${i}" aria-label="${label}">
        <img src="/img/products/${p.slug}${mod ? '-' + mod : ''}-480.webp" alt="" width="120" height="150" loading="lazy" decoding="async" onerror="this.classList.add('img-failed')">
      </button>`
    )
    .join('');
};

const variantPicker = (p) => `
<div class="variants">
  <div class="variant-row" role="radiogroup" aria-label="رنگ" data-colors>
    ${p.colors
      .map(
        (c, i) => `<button type="button" class="swatch${i === 0 ? ' is-on' : ''}" role="radio" aria-checked="${i === 0}" data-color="${i}" style="--sw:${c.hex}">
        <i></i><span>${c.name}</span>
      </button>`
      )
      .join('')}
  </div>
  <div class="variant-row" role="radiogroup" aria-label="سایز" data-sizes>
    ${p.sizes
      .map(
        (s) => `<button type="button" class="size-chip${s.stock ? '' : ' is-out'}"${s.stock ? '' : ' disabled title="ناموجود" aria-disabled="true"'} role="radio" aria-checked="false" data-size="${s.label}">
        ${s.label}${s.stock ? '' : ' <s>ناموجود</s>'}
      </button>`
      )
      .join('')}
  </div>
  <p class="variant-hint" data-variant-hint>رنگ و سایز را انتخاب کن.</p>
</div>`;

const specsTable = (p) => `
<table class="spec-table">
  <caption class="sr-only">مشخصات فنی ${p.name}</caption>
  <tbody>
    ${p.specs.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}
  </tbody>
</table>`;

const sizeGuide = () => `
<section class="size-guide" id="size-guide" aria-labelledby="sg-title">
  <h3 id="sg-title">راهنمای اندازه (سانتی‌متر)</h3>
  <table class="spec-table sg-table">
    <thead><tr><th scope="col">سایز</th><th scope="col">دور سینه</th><th scope="col">قد</th><th scope="col">کمر (کراپ)</th></tr></thead>
    <tbody>
      <tr><th scope="row">S</th><td>۸۴</td><td>۵۸–۶۴</td><td>۴۰</td></tr>
      <tr><th scope="row">M</th><td>۸۸</td><td>۶۰–۶۶</td><td>۴۲</td></tr>
      <tr><th scope="row">L</th><td>۹۲</td><td>۶۲–۶۸</td><td>۴۴</td></tr>
      <tr><th scope="row">XL</th><td>۹۶</td><td>۶۴–۷۰</td><td>۴۶</td></tr>
    </tbody>
  </table>
  <p class="sg-note">اندازه‌ها روی پارچهٔ صاف، با خطای ±۱ سانتی‌متر. بین دو سایزی؟ سایز بزرگ‌تر برای فرم آزاد.</p>
</section>`;

const trustRow = () => `
<ul class="pt-trust">
  <li>${icons.truck}<span>ارسال رایگان بالای ${money(site.commerce.freeShipThreshold)}</span></li>
  <li>${icons.return}<span>مرجوعی ۷ روزه</span></li>
  <li>${icons.ruler}<span>جدول اندازهٔ واقعی</span></li>
</ul>`;

const related = (p) => {
  const list = inCat(p.cat).filter((x) => x.slug !== p.slug).slice(0, 4);
  const fill = products.filter((x) => x.slug !== p.slug && !list.includes(x)).slice(0, 4 - list.length);
  return `
<section class="related block-sm" aria-labelledby="rel-title">
  <div class="wrap">
    <div class="sec-head"><div><p class="kicker">پیشنهاد</p><h2 id="rel-title">محصولات مرتبط</h2></div></div>
    <ul class="product-grid">${[...list, ...fill].map((x) => productCard(x)).join('')}</ul>
  </div>
</section>`;
};

const faqs = () =>
  faqBlock(
    [
      ['سایزم را چطور انتخاب کنم؟', 'جدول بالا بر پایهٔ اندازهٔ واقعی پارچه است؛ بین دو سایز، سایز بزرگ‌تر برای فرم آزادتر.'],
      ['محصول چه زمانی می‌رسد؟', 'تهران ۲ تا ۴ روز کاری، شهرستان ۳ تا ۷ روز کاری پس از تأیید سفارش.'],
      ['اگر اندازه نبود چه کنم؟', 'تا ۷ روز امکان مرجوعی یا تعویض سایز هست؛ شرایط کامل در صفحهٔ مرجوعی.'],
      ['جنس و شست‌وشو را از کجا بفهمم؟', 'مشخصات فنی، راهنمای شست‌وشو و «مناسب/مناسب نیست» هر محصول در همان صفحهٔ خودش است.'],
    ],
    { title: 'پرسش‌های این محصول', id: 'p-faq' }
  );

const body = (p) => `
<article class="product-page block-sm" data-product-page data-slug="${p.slug}">
  <div class="wrap p-grid">
    <div class="p-gallery" data-gallery>
      <div class="p-stage">
        <img class="p-main" data-main-img src="/img/products/${p.slug}-1080.webp" alt="${p.alt}" width="1080" height="1350" fetchpriority="high" decoding="async"
          onerror="this.classList.add('img-failed')">
        <canvas class="scene-canvas p-canvas" data-product-canvas aria-hidden="true"></canvas>
        <button type="button" class="btn btn-ghost p-3d" data-toggle-3d aria-pressed="false">${icons.spin3d} نمای سه‌بعدی</button>
        <p class="p-3d-note" data-3d-note hidden>رندر نمایشی از فرم و رنگ انتخابی؛ برای جزئیات پارچه از عکس‌ها استفاده کن.</p>
      </div>
      <div class="p-thumbs" data-thumbs>${thumbs(p)}</div>
    </div>

    <div class="p-info">
      ${crumbs(p)}
      <h1 data-p-name>${p.name}</h1>
      <p class="p-cat" data-p-cat>${p.cat_fa} · کد ${fa(p.slug.replace(/[^a-z0-9]/g, '').slice(0, 6).replace(/[a-z]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)))}</p>
      <div class="p-price" data-p-price>${priceHtml(p, { big: true })}</div>
      <p class="p-desc" data-p-desc>${p.desc}</p>

      ${variantPicker(p)}

      <div class="p-stockbar">
        <span class="stock-dot" aria-hidden="true"></span>
        <span data-p-stock>موجود در انبار — ارسال ۲ تا ۴ روز کاری (تهران)</span>
      </div>

      <div class="p-cta">
        <button type="button" class="btn btn-primary btn-block" data-add="${p.slug}" data-p-add>افزودن به سبد</button>
        <p class="p-cta-note">سفارش تلفنی/تلگرامی؛ پرداخت پس از تأیید — بدون درگاه آنلاین.</p>
      </div>

      ${trustRow()}

      <div class="p-details">
        <details open><summary>مشخصات فنی</summary><div class="d-body" data-p-specs>${specsTable(p)}</div></details>
        <details><summary>چه کسی برایش مناسب است؟</summary><div class="d-body"><p data-p-fitfor><b>مناسب:</b> ${p.fitFor}</p><p data-p-fitnot><b>مناسب نیست:</b> ${p.fitNot}</p></div></details>
        <details><summary>نگهداری و شست‌وشو</summary><div class="d-body"><p data-p-care>${p.care}</p></div></details>
        <details><summary>ارسال و مرجوعی</summary><div class="d-body"><p>ارسال رایگان بالای ${money(site.commerce.freeShipThreshold)}؛ مرجوعی تا ۷ روز پس از تحویل. <a href="shipping.html">جزئیات ارسال</a> · <a href="returns.html">شرایط مرجوعی</a></p></div></details>
      </div>

      ${sizeGuide()}
    </div>
  </div>
</article>

${related(p)}
${faqs(p)}

<div class="mobile-bar" data-mobile-bar>
  <div class="mb-price" data-p-price-mobile>${priceHtml(p)}</div>
  <button type="button" class="btn btn-primary" data-add="${p.slug}" data-p-add>افزودن به سبد</button>
</div>`;

export function productMeta(p = p0) {
  const off = discountPct(p);
  return {
    file: 'product.html',
    title: `${p.name} — ${p.cat_fa} | ${site.brand_fa}`,
    desc: `${p.name}؛ ${p.desc.slice(0, 90)} قیمت ${money(p.price)}${off ? ` (${fa(off)}٪ تخفیف)` : ''}، ارسال رایگان بالای ۱٬۵۰۰٬۰۰۰ تومان و مرجوعی ۷ روزه.`,
    nav: 'shop.html',
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'خانه', item: site.url + '/' },
          { '@type': 'ListItem', position: 2, name: 'فروشگاه', item: site.url + '/shop.html' },
          { '@type': 'ListItem', position: 3, name: p.cat_fa, item: `${site.url}/shop.html?cat=${p.cat}` },
          { '@type': 'ListItem', position: 4, name: p.name, item: `${site.url}/product.html?p=${p.slug}` },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: p.name,
        sku: p.slug,
        description: p.desc,
        image: [
          `${site.url}/img/products/${p.slug}-1080.webp`,
          `${site.url}/img/hero/hero-crop-1080.webp`,
        ],
        brand: { '@type': 'Brand', name: 'ARA' },
        offers: {
          '@type': 'Offer',
          price: String(p.price),
          priceCurrency: 'IRT',
          availability: p.sizes.some((s) => s.stock)
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          url: `${site.url}/product.html?p=${p.slug}`,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          ['سایزم را چطور انتخاب کنم؟', 'جدول اندازه بر پایهٔ اندازهٔ واقعی پارچه است؛ بین دو سایز، سایز بزرگ‌تر برای فرم آزادتر.'],
          ['محصول چه زمانی می‌رسد؟', 'تهران ۲ تا ۴ روز کاری، شهرستان ۳ تا ۷ روز کاری پس از تأیید سفارش.'],
          ['امکان مرجوعی هست؟', 'تا ۷ روز پس از تحویل، به‌شرط پوشیده نشدن محصول.'],
          ['پرداخت چطور انجام می‌شود؟', 'پس از تأیید تلفنی سفارش، کارت به کارت؛ بدون درگاه آنلاین.'],
        ].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
    body: body(p),
  };
}
