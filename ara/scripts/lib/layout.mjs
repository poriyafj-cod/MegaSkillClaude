// Layout, header/footer and reusable blocks for every ARA page (build-time, Node).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const site = JSON.parse(readFileSync(path.join(ROOT, 'src/data/site.json'), 'utf8'));
export const { products } = JSON.parse(readFileSync(path.join(ROOT, 'src/data/products.json'), 'utf8'));

/* ---------- formatting (kept in sync with src/lib/fa.ts) ---------- */
export const fa = (s) => String(s).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
export const money = (n) => fa(Number(n).toLocaleString('en-US').replace(/,/g, '٬')) + ' تومان';
export const moneyShort = (n) => fa(Number(n).toLocaleString('en-US').replace(/,/g, '٬'));
export const discountPct = (p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
export const bySlug = (slug) => products.find((p) => p.slug === slug);
export const inCat = (cat) => products.filter((p) => p.cat === cat);
export const onSale = () => products.filter((p) => p.oldPrice);
export const fresh = () => products.filter((p) => p.isNew);
export const featured = () => products.filter((p) => p.featured);
export const minPrice = () => Math.min(...products.map((p) => p.price));

/* ---------- icons (inline SVG, stroke currentColor) ---------- */
const svg = (d, extra = '') =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const icons = {
  truck: svg('<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>'),
  return: svg('<path d="M9 5 4 10l5 5"/><path d="M4 10h10a6 6 0 0 1 0 12h-3"/>'),
  ruler: svg('<path d="M4 8h16v8H4z"/><path d="M8 8v3M12 8v4M16 8v3"/>'),
  phone: svg('<path d="M6 3h4l2 5-2.5 1.5a12 12 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2.2 2A16 16 0 0 1 4 5.2 2 2 0 0 1 6 3z"/>'),
  package: svg('<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/>'),
  card: svg('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
  bag: svg('<path d="M6 8h12l-1 12H7z"/><path d="M9 8a3 3 0 0 1 6 0"/>'),
  close: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  star: svg('<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4 7.2 18.9l.9-5.4L4.2 9.7l5.4-.8z"/>'),
  sparkle: svg('<path d="M12 4v5M12 15v5M4 12h5M15 12h5"/><circle cx="12" cy="12" r="2.4"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  copy: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  spin3d: svg('<ellipse cx="12" cy="12" rx="8.5" ry="4"/><path d="M12 3.5c2.5 2.2 3.8 5 3.8 8.5S14.5 18.3 12 20.5c-2.5-2.2-3.8-5-3.8-8.5S9.5 5.7 12 3.5z"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
};

/* ---------- small blocks ---------- */
export const faqBlock = (items, { title = 'پرسش‌های پرتکرار', id = 'faq' } = {}) => `
<section class="faq block" aria-labelledby="${id}-title" id="${id}">
  <div class="wrap">
    <p class="kicker">پرسش‌ها</p>
    <h2 id="${id}-title">${title}</h2>
    <div class="faq-list">
      ${items
        .map(
          ([q, a]) => `<details class="faq-item">
        <summary>${q}</summary>
        <div class="faq-a"><p>${a}</p></div>
      </details>`
        )
        .join('\n      ')}
    </div>
  </div>
</section>`;

export function priceHtml(p, { big = false } = {}) {
  const off = discountPct(p);
  return `<span class="price${big ? ' price-lg' : ''}"><span class="price-now">${money(p.price)}</span>${
    p.oldPrice ? `<s class="price-old">${money(p.oldPrice)}</s><span class="price-off">${fa(off)}٪</span>` : ''
  }</span>`;
}

/* ---------- product card ---------- */
export function productCard(p, { eager = false, index = 0 } = {}) {
  const badges = [];
  if (p.oldPrice) badges.push(`<span class="badge badge-sale">${fa(discountPct(p))}٪ تخفیف</span>`);
  if (p.isNew) badges.push('<span class="badge badge-new">جدید</span>');
  if (p.low) badges.push('<span class="badge badge-low">موجودی کم</span>');
  const src = (w) => `/img/products/${p.slug}-${w}.webp`;
  return `<li class="product-card" data-tilt data-slug="${p.slug}">
  <a class="pc-link" href="product.html?p=${p.slug}">
    <span class="pc-media">
      <img src="${src(768)}" alt="${p.alt}" width="768" height="960" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}
        srcset="${src(480)} 480w, ${src(768)} 768w, ${src(1080)} 1080w"
        sizes="(min-width:1200px) 25vw, (min-width:900px) 33vw, (min-width:480px) 50vw, 90vw"
        onerror="this.classList.add('img-failed')">
      ${badges.length ? `<span class="pc-badges">${badges.slice(0, 2).join('')}</span>` : ''}
    </span>
    <h3 class="pc-name">${p.name}</h3>
  </a>
  <div class="pc-meta">
    ${priceHtml(p)}
    <span class="pc-colors" aria-hidden="true">${p.colors.map((c) => `<i style="--sw:${c.hex}"></i>`).join('')}</span>
  </div>
  <button class="btn btn-quick" type="button" data-add="${p.slug}" ${p.sizes.every((s) => !s.stock) ? 'disabled' : ''}>افزودن سریع</button>
</li>`;
}

export const productGrid = (list, { eager = false, id = '', live = false } = {}) =>
  `<ul class="product-grid"${id ? ` id="${id}"` : ''}${live ? ' aria-live="polite"' : ''}>${list
    .map((p, i) => productCard(p, { eager: eager || i < 4, index: i }))
    .join('')}</ul>`;

/* ---------- header / announcement / footer ---------- */
const NAV = [
  ['shop.html', 'فروشگاه'],
  ['shop.html?cat=crop', 'کراپ‌تاپ'],
  ['shop.html?cat=tank', 'تاپ'],
  ['shop.html?cat=tee', 'تی‌شرت'],
  ['about.html', 'درباره'],
  ['contact.html', 'تماس'],
];

function navList(current, cls = '') {
  return `<ul class="${cls}">${NAV.map(
    ([href, label]) =>
      `<li><a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a></li>`
  ).join('')}</ul>`;
}

const header = (current) => `
<a class="skip-link" href="#main">پرش به محتوا</a>
<div class="announcement" data-announcement role="region" aria-label="پیام ویژه">
  <p>${site.announcement.text}
    <button type="button" class="announcement-code" data-copy="${site.announcement.code}">کد ${site.announcement.code} ${icons.copy}</button>
  </p>
  <button type="button" class="announcement-close" data-announcement-close aria-label="بستن پیام">${icons.close}</button>
</div>
<header class="site-header" data-header>
  <div class="header-inner wrap">
    <a class="logo" href="index.html" aria-label="آرا — خانه">
      <span class="logo-latin">ARA</span><span class="logo-fa">آرا</span>
    </a>
    <nav class="main-nav" aria-label="ناوبری اصلی">${navList(current, 'nav-desktop')}</nav>
    <div class="header-actions">
      <button type="button" class="icon-btn" data-search-open aria-label="جست‌وجوی محصولات">${icons.search}</button>
      <button type="button" class="icon-btn cart-btn" data-cart-open aria-label="سبد خرید">
        ${icons.bag}<span class="cart-count" data-cart-count hidden>۰</span>
      </button>
      <details class="nav-mobile" data-nav-mobile>
        <summary aria-label="منو"><span class="burger" aria-hidden="true"><i></i><i></i><i></i></span></summary>
        <div class="nav-mobile-panel">${navList(current, 'nav-mobile-list')}</div>
      </details>
    </div>
  </div>
</header>`;

const footer = () => `
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="f-col f-brand">
      <a class="logo" href="index.html"><span class="logo-latin">ARA</span><span class="logo-fa">آرا</span></a>
      <p class="f-tag">${site.category_fa} با سایزبندی صادقانه و ارسال به سراسر ایران.</p>
      <ul class="f-contact">
        <li>${icons.phone}<a href="tel:${site.contact.phone_href}">${site.contact.phone_display}</a></li>
        <li>${icons.arrow}<span>${site.contact.telegram}</span></li>
        <li>${icons.package}<a href="mailto:${site.contact.email}">${site.contact.email}</a></li>
      </ul>
      <p class="f-note">${site.contact.sample_note}</p>
    </div>
    <div class="f-col">
      <h2 class="f-title">دسته‌ها</h2>
      <ul>
        <li><a href="shop.html?cat=crop">کراپ‌تاپ (${fa(inCat('crop').length)})</a></li>
        <li><a href="shop.html?cat=tank">تاپ (${fa(inCat('tank').length)})</a></li>
        <li><a href="shop.html?cat=tee">تی‌شرت (${fa(inCat('tee').length)})</a></li>
        <li><a href="shop.html?tag=sale">تخفیف‌دار (${fa(onSale().length)})</a></li>
        <li><a href="shop.html?tag=new">تازه‌رسیده (${fa(fresh().length)})</a></li>
      </ul>
    </div>
    <div class="f-col">
      <h2 class="f-title">راهنما و سیاست</h2>
      <ul>
        <li><a href="shipping.html">ارسال و تحویل</a></li>
        <li><a href="returns.html">مرجوعی و تعویض</a></li>
        <li><a href="privacy.html">حریم خصوصی</a></li>
        <li><a href="terms.html">شرایط استفاده</a></li>
        <li><a href="contact.html">تماس و پیگیری سفارش</a></li>
      </ul>
    </div>
    <div class="f-col">
      <h2 class="f-title">سفارش و پرداخت</h2>
      <ul>
        <li>سفارش تلفنی و تلگرامی</li>
        <li>پرداخت کارت به کارت پس از تأیید</li>
        <li>بدون درگاه آنلاین (نسخهٔ نمونه)</li>
        <li>ارسال رایگان بالای ${money(site.commerce.freeShipThreshold)}</li>
      </ul>
      <button type="button" class="motion-toggle" data-motion-toggle aria-pressed="false">توقف انیمیشن‌ها</button>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <p>© ${fa(1405)} آرا — این سایت یک نمونهٔ نمایشی است؛ قیمت‌ها و نظرها جنبهٔ نمونه دارند.</p>
    <p class="f-latin" aria-hidden="true">ARA · CROP &amp; TOP</p>
  </div>
</footer>
<div id="cart-root"></div>
<div id="search-root"></div>`;

/* ---------- page shell ---------- */
export function page({
  file,
  title,
  desc,
  route = file,
  nav = '',
  body,
  jsonld = [],
  bodyClass = '',
  ogImage = '/img/og.jpg',
}) {
  const canonical = route === 'index.html' ? site.url + '/' : `${site.url}/${route.split('?')[0]}`;
  const jsonldHtml = jsonld.length
    ? `\n    <script type="application/ld+json">${JSON.stringify(jsonld)}</script>`
    : '';
  return `<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${desc}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${canonical}" />
    <meta name="theme-color" content="#0A0A0D" />
    <meta name="color-scheme" content="dark" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/favicon.svg" />
    <link rel="manifest" href="/site.webmanifest" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="fa_IR" />
    <meta property="og:site_name" content="ARA" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${site.url}${ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${desc}" />
    <meta name="twitter:image" content="${site.url}${ogImage}" />
    <link rel="stylesheet" href="/src/styles/main.css" />
    <noscript><style>[data-reveal]{opacity:1!important;transform:none!important}.scene-canvas,.spin-hint,.p-3d{display:none!important}</style></noscript>${jsonldHtml}
  </head>
  <body class="${bodyClass}">
${header(nav)}
    <main id="main">
${body}
    </main>
${footer()}
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}
