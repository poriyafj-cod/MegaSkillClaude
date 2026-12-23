import {cats, channels, contact, fa, products, rules, shippingFor, site, toman} from './site.mjs';
import {icon} from './icons.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const href = (p) => `piece-${p.slug}.html`;
const img = (p, f = 0, size = '') => `assets/img/${p.slug}-${f}${size}.webp`;
const million = fa(rules.freeShippingFrom / 1e6);
const abs = (u) => (site.url ? `${site.url}/${u}` : u);
const by = (type) => products.find((p) => p.type === type);
const samples = products.some((p) => p.sample);
const price = (p) => `${toman(p.price)}${p.sample ? ' <small>نمونه</small>' : ''}`;


const org = () => ({'@context': 'https://schema.org', '@type': 'Organization', name: site.name, alternateName: 'Dihan Atelier', ...(site.url && {url: site.url, logo: abs('assets/img/icon-512.png')}), ...(contact.phone && {telephone: contact.phone}), ...(contact.email && {email: contact.email}), ...(contact.instagram && {sameAs: [`https://www.instagram.com/${contact.instagram}`]})});
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const NAV = [['shop.html', 'فروشگاه'], ['about.html', 'دربارهٔ دیهان'], ['contact.html', 'تماس']];

export function layout({file, title, desc, body, cls = '', schema = [], og = 'assets/img/og.jpg', canonical = file, preload = '', base = '', noindex = false}) {
  const nav = NAV.map(([u, t]) => `<a href="${u}"${u === file ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">${base}
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0a1d1f">${noindex ? '\n<meta name="robots" content="noindex">' : ''}${site.url && !noindex ? `\n<link rel="canonical" href="${abs(canonical === 'index.html' ? '' : canonical.replace('.html', ''))}">` : ''}
<meta property="og:type" content="website"><meta property="og:locale" content="fa_IR"><meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${abs(og)}">
<link rel="icon" href="assets/img/icon-180.png" type="image/png"><link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="preload" href="assets/fonts/gulzar.woff2" as="font" type="font/woff2" crossorigin>${preload}
<link rel="stylesheet" href="assets/css/style.css?v=__CSS__">
<script>document.documentElement.classList.add('js')</script>
<script src="assets/js/app.js?v=__APP__" data-scene="assets/js/scene.js?v=__SCENE__" defer></script>
${[org(), ...schema].map(ld).join('\n')}
</head>
<body class="${cls}">
${base ? '' : '<a class="skip-link" href="#main">پرش به محتوای اصلی</a>'}
<header class="top">
  <a class="brand" href="index.html" aria-label="دیهان، صفحهٔ اصلی"><span>${site.name}</span></a>
  <nav id="nav" aria-label="ناوبری اصلی">${nav}</nav>
  <div class="top-end">
    <button class="icon-btn" id="open-cart" type="button" aria-haspopup="dialog">${icon('bag')}<span class="sr">سبد خرید</span><b id="cart-count" hidden></b></button>
    <button class="icon-btn burger" id="open-menu" type="button" aria-expanded="false" aria-controls="nav">${icon('menu')}<span class="sr">فهرست</span></button>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <a class="brand" href="index.html" aria-label="دیهان، صفحهٔ اصلی">${site.name}</a>
  <nav aria-label="پیوندهای پایین صفحه"><a href="shop.html">فروشگاه</a><a href="shipping.html">ارسال</a><a href="returns.html">بازگشت کالا</a><a href="terms.html">شرایط فروش</a><a href="privacy.html">حریم خصوصی</a><a href="contact.html">تماس</a><button type="button" id="motion">توقف حرکت‌ها</button></nav>
  <p>${channels() ? '' : 'این نسخه پیش‌نمایش است و سفارش نمی‌پذیرد. '}${samples ? 'قیمت و مشخصات آثاری که «نمونه» دارند هنوز نهایی نیست. ' : ''}تصویرها رندر سه‌بعدی‌اند.</p>
</footer>
<dialog id="cart" class="drawer" aria-labelledby="cart-t"><div class="drawer-in">
  <header><h2 id="cart-t">سبد خرید</h2><button class="icon-btn" type="button" data-close>${icon('close')}<span class="sr">بستن سبد</span></button></header>
  <ul id="cart-list"></ul><div id="cart-foot"></div>
</div></dialog>
<div id="toast" role="status" aria-live="polite"></div>
</body>
</html>
`;
}

const card = (p, i = 0, H = 'h3') => `<li class="card${/bowl|box|plate|nuts|fruit/.test(p.type) ? '' : ' tall'}" data-cat="${p.cat}" data-price="${p.price}" data-order="${i}"><a href="${href(p)}">
  <span class="card-pic"><img src="${img(p, 0, '-480')}" alt="${esc(p.name)}، ${esc(p.finishes[0].n)}" width="480" height="480" ${i > 2 ? 'loading="lazy" ' : ''}decoding="async"><img class="alt" src="${img(p, 'b', '-480')}" alt="" width="480" height="480" loading="lazy" decoding="async"></span>
  <${H}>${p.name}</${H}><p>${p.origin}، ${p.dims}</p><strong>${price(p)}</strong></a>
  <button class="add" type="button" data-add="${p.id}" aria-label="افزودن ${esc(p.name)} به سبد">${icon('plus', 20)}</button></li>`;

const faqs = [
  ['شناسنامهٔ اصالت چه چیزی را نشان می‌دهد؟', 'نام استادکار، شهر، تاریخ ساخت و شمارهٔ یکتای اثر. این برگه همراه خود اثر فرستاده می‌شود.'],
  ['اثری که می‌رسد دقیقاً شبیه مدل سه‌بعدی است؟', 'فرم، ابعاد و نقش یکی است. ولی کار دست است؛ رنگ پشم، سایهٔ لعاب و ضخامت خط در هر نمونه کمی فرق می‌کند.'],
  ['هزینهٔ ارسال چقدر است؟', `${toman(rules.shipping)} برای هر سفارش. از ${million} میلیون تومان به بالا رایگان است.`],
  ['اگر با آنچه دیدم فرق داشت؟', `تا ${fa(rules.returnDays)} روز پس از تحویل می‌توانید اثر را به دلیل مغایرت برگردانید. جزئیات در صفحهٔ بازگشت کالا آمده است.`]
];
const faqBlock = (list) => `<div class="faq">${list.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
const faqLd = (list) => ({'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: a}}))});

/* ───────────────────────── home: a walk through the hall ───────────────────────── */
const go = (p, t) => `<a class="see" href="${href(p)}">${t}</a>`;
const label = (type, h, line, t) => { const p = by(type); return `<h2><a href="${href(p)}">${h}</a></h2><p>${line}</p>${go(p, t)}`; };
// One entry per camera stop in src/scene/hall.js, in the same order.
export const stops = () => [
  ['فرش اصفهان آویخته در طاق‌نمای تالار که دنباله‌اش روی زمین پهن شده است', `<h1>زیباترین چیزِ خانه،<br>کارِ دست است</h1><p>فرش و قلیچهٔ دستباف، ابریشم، تابلوفرش، گلیم، مفرق و مس.</p><a class="btn" href="shop.html">ورود به فروشگاه</a>`],
  ['نمای نزدیک ترنج فرش اصفهان', label('carpet', 'فرش اصفهان', 'فرش نفیس دستباف، ۲۰۰ × ۳۰۰', 'دیدن این فرش')],
  ['قلیچهٔ ابریشم محرابی آویخته در طاقچه', label('silk', 'قلیچهٔ ابریشم', 'درخت زندگی، زیر طاق محراب، ۸۰ × ۱۲۰', 'دیدن این قلیچه')],
  ['قلیچهٔ قشقایی روی سکوی سنگی', label('rug', 'قلیچهٔ قشقایی', 'دستباف، سه ترنج بر زمینهٔ سرمه‌ای، ۱۰۰ × ۱۵۰', 'دیدن این قلیچه')],
  ['تابلوفرش گل و مرغ با قاب طلایی', label('tableau', 'تابلوفرش', 'گل و مرغ، ۶۰ × ۸۰، با سه رنگ قاب', 'دیدن این تابلو')],
  ['گلیم لوزی روی نیمکت سنگی', label('kilim', 'گلیم', 'لوزی‌های روناسی و خردلی، ۱۲۰ × ۱۸۰', 'دیدن این گلیم')],
  ['تابلو مفرق کنده‌کاری‌شده با نقش دو طاووس', label('bronze', 'تابلو مفرق', 'کنده‌کاری برجسته، دو طاووس رو به هم', 'دیدن این تابلو')],
  ['ست مس میوه‌خوری و آجیل‌خوری روی میز سنگی', `<h2>آجیل‌خوری و میوه‌خوری</h2><p>دو ست هفت‌پارچهٔ مس، با قلمزنی یکسان.</p><p class="pair">${go(by('nuts'), 'ست آجیل‌خوری')}${go(by('fruit'), 'ست میوه‌خوری')}</p>`],
  ['کاسهٔ مسی، تنگ، بشقاب خاتم، جعبهٔ خاتم، گلدان و چراغ سفالی کنار هم', `<h2>سفال، خاتم و مینا</h2><p>گلدان، تنگ، چراغ، جعبه و بشقاب؛ کار میبد، اصفهان، کاشان و شیراز.</p><a class="btn" href="shop.html">همهٔ ${fa(products.length)} اثر و قیمت‌ها</a>`]
];
export function home() {
  const pic = (i, alt) => `<picture><source media="(max-aspect-ratio:1/1)" srcset="assets/img/hall-${i}-m.webp" width="780" height="1500"><img src="assets/img/hall-${i}.webp" alt="${alt}" width="1600" height="900" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></picture>`;
  return layout({
    file: 'index.html', cls: 'home', title: 'دیهان | فرش دستباف، تابلوفرش، گلیم، مفرق و مس',
    desc: 'فرش نفیس دستباف، قلیچه و ابریشم، تابلوفرش، گلیم، تابلو مفرق کنده‌کاری‌شده و ست مس آجیل‌خوری و میوه‌خوری؛ هر اثر را سه‌بعدی و با ابعاد واقعی ببینید.',
    preload: '\n<link rel="preload" as="image" href="assets/img/hall-0.webp" type="image/webp" media="(min-aspect-ratio:1/1)" fetchpriority="high"><link rel="preload" as="image" href="assets/img/hall-0-m.webp" type="image/webp" media="(max-aspect-ratio:1/1)" fetchpriority="high">',
    schema: [{'@context': 'https://schema.org', '@type': 'ItemList', itemListElement: products.map((p, i) => ({'@type': 'ListItem', position: i + 1, name: p.name, url: abs(href(p))}))}],
    body: `<div class="hall" id="hall"><div class="hall-stage" aria-hidden="true"><canvas></canvas></div>
${stops().map(([alt, cap], i) => `<section class="stop">${pic(i, alt)}<div class="cap">${cap}</div></section>`).join('\n')}
</div>`
  });
}

/* ───────────────────────── shop ───────────────────────── */
export function shop() {
  const n = (k) => products.filter((p) => p.cat === k).length;
  return layout({
    file: 'shop.html', title: 'فروشگاه دیهان | فرش، تابلوفرش، گلیم، مفرق و مس', desc: 'همهٔ آثار دیهان با قیمت، شهر و ابعاد: فرش نفیس، قلیچه و ابریشم، تابلوفرش، گلیم، تابلو مفرق، ست مس، سفال، خاتم و چراغ.',
    schema: [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'خانه', item: abs('index.html')}, {'@type': 'ListItem', position: 2, name: 'فروشگاه', item: abs('shop.html')}]}],
    body: `<div class="wrap page"><h1>فروشگاه</h1>
<div class="tools" role="group" aria-label="فیلتر و مرتب‌سازی"><div class="chips">
<button type="button" data-cat="all" aria-pressed="true">همه</button>${Object.entries(cats).map(([k, t]) => `<button type="button" data-cat="${k}" aria-pressed="false">${t} <i>${fa(n(k))}</i></button>`).join('')}</div>
<label>ترتیب <select id="sort"><option value="">پیشنهادی</option><option value="price-asc">ارزان به گران</option><option value="price-desc">گران به ارزان</option></select></label></div>
<p class="sr" id="count" aria-live="polite"></p><ul class="grid" id="grid">${products.map((p, i) => card(p, i, 'h2')).join('')}</ul></div>`
  });
}

/* ───────────────────────── product ───────────────────────── */
export function piece(p, file = href(p)) {
  const others = products.filter((x) => x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 3);
  const q = [...(p.days ? [['زمان ساخت چقدر است؟', `ساخت این اثر حدود ${fa(p.days)} روز کار می‌برد.`]] : []), ['چطور نگه‌داری کنم؟', p.care], ['هزینهٔ ارسال این اثر چقدر است؟', shippingFor(p.price) ? `${toman(rules.shipping)}. با رسیدن سبد به ${million} میلیون تومان رایگان می‌شود.` : 'رایگان است.'], ['می‌توانم برگردانم؟', `بله، تا ${fa(rules.returnDays)} روز پس از تحویل اگر با آنچه دیده‌اید مغایرت داشته باشد.`]];
  const main = href(p);
  return layout({
    file, canonical: main, noindex: file !== main, cls: 'product', title: `${p.name} — ${cats[p.cat]} | دیهان`, desc: `${p.desc} ${p.dims}، ${p.material}. ${p.origin}.`, og: `assets/img/${p.slug}-og.jpg`,
    preload: `\n<link rel="preload" as="image" href="${img(p)}" type="image/webp" fetchpriority="high">`,
    schema: [
      {'@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.desc, sku: p.id, category: cats[p.cat], material: p.material, image: [abs(img(p)), abs(img(p, 'b'))], brand: {'@type': 'Brand', name: site.name}, ...(!p.sample && {offers: {'@type': 'Offer', price: String(p.price * 10), priceCurrency: 'IRR', url: abs(main)}})},
      {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['خانه', 'index.html'], [cats[p.cat], `shop.html?cat=${p.cat}`], [p.name, main]].map(([name, u], i) => ({'@type': 'ListItem', position: i + 1, name, item: abs(u)}))}, faqLd(q)],
    body: `<div class="wrap pdp" data-piece="${p.id}">
<div class="stage" id="stage">
  <div class="stage-view"><img id="still" src="${img(p)}" alt="${esc(p.name)}، ${esc(p.finishes[0].n)}" width="900" height="900" fetchpriority="high">
  <canvas tabindex="0" role="img" aria-label="مدل سه‌بعدی ${esc(p.name)}؛ با کلیدهای جهت بچرخانید و با + و − بزرگ و کوچک کنید" hidden></canvas><div class="over" id="over"></div></div>
  <div class="stage-bar" id="bar" hidden>
    <button type="button" data-do="spin" aria-pressed="true">${icon('spin')}<span>چرخش</span></button><button type="button" data-do="dims" aria-pressed="false">${icon('ruler')}<span>ابعاد</span></button>${p.act ? `<button type="button" data-do="open" aria-pressed="false">${icon('lid')}<span>${p.act[0]}</span></button>` : ''}
    <span class="gap"></span><button type="button" data-do="out">${icon('minus')}<span class="sr">کوچک‌تر</span></button><button type="button" data-do="in">${icon('plus')}<span class="sr">بزرگ‌تر</span></button><button type="button" data-do="reset">${icon('reset')}<span class="sr">بازگشت به نمای اول</span></button></div>
  <button type="button" class="btn ghost start3d" id="start3d" hidden>${icon('cube')} نمایش سه‌بعدی</button>
</div>
<div class="info">
  <nav class="crumbs" aria-label="مسیر"><a href="shop.html">فروشگاه</a><a href="shop.html?cat=${p.cat}">${cats[p.cat]}</a></nav>
  <h1>${p.name}</h1><p class="lead">${p.desc}</p>
  <p class="price">${price(p)}</p>
  ${p.finishes.length > 1 ? `<fieldset class="finish"><legend>پرداخت: <b id="finish-name">${p.finishes[0].n}</b></legend>${p.finishes.map((f, i) => `<label><input type="radio" name="finish" value="${i}"${i ? '' : ' checked'}><i style="--c:${f.s || f.c}"></i><span class="sr">${f.n}</span></label>`).join('')}</fieldset>` : ''}
  <div class="buy"><button class="btn" type="button" id="buy">افزودن به سبد</button><p>${shippingFor(p.price) ? `ارسال ${toman(rules.shipping)}` : 'ارسال رایگان'} و بیمه‌شده</p></div>
  <dl class="specs"><div><dt>ساخت</dt><dd>${p.origin}</dd></div><div><dt>مواد</dt><dd>${p.material}</dd></div><div><dt>ابعاد</dt><dd>${p.dims}</dd></div>${p.days ? `<div><dt>زمان ساخت</dt><dd>${fa(p.days)} روز</dd></div>` : ''}<div><dt>همراه اثر</dt><dd>شناسنامهٔ اصالت با شمارهٔ یکتا</dd></div></dl>
  <div class="fits"><div><h2>جایش کجاست</h2><p>${p.fit}</p></div><div><h2>جایش کجا نیست</h2><p>${p.unfit}</p></div></div>
</div></div>
<section class="near wrap" aria-labelledby="t-near"><img src="${img(p, 'b')}" alt="${esc(p.name)} از زاویه‌ای دیگر" width="900" height="900" loading="lazy" decoding="async"><div><h2 id="t-near">از نزدیک</h2><ul>${p.spots.map((s) => `<li><b>${s.t}</b>${s.d}</li>`).join('')}</ul></div></section>
<section class="wrap ask" aria-labelledby="t-f"><h2 id="t-f">پرسش‌های این اثر</h2>${faqBlock(q)}</section>
<section class="wrap rel" aria-labelledby="t-r"><h2 id="t-r">آثار دیگر</h2><ul class="grid">${others.map((x) => card(x, 9)).join('')}</ul></section>
<div class="buybar" id="buybar"><span><b>${p.name}</b><small>${toman(p.price)}</small></span><button class="btn" type="button">افزودن به سبد</button></div>`
  });
}

/* ───────────────────────── text pages ───────────────────────── */
const text = (o, h, inner) => layout({...o, body: `<article class="wrap prose"><h1>${h}</h1>${inner}</article>`});
const reviewed = `<p class="fine">آخرین بازبینی: ${site.reviewed}</p>`;
const reach = `<a href="contact.html">صفحهٔ تماس</a>`;

export const about = () => layout({
  file: 'about.html', title: 'دربارهٔ دیهان | فرش و صنایع دستی ایران', desc: 'دیهان فرش، قلیچه، تابلوفرش، گلیم، مفرق، مس، سفال و خاتم را با مدل سه‌بعدی و ابعاد واقعی نشان می‌دهد تا پیش از خرید بدانید چه می‌گیرید.',
  body: `<article class="wrap about"><div><h1>کارِ دست را باید از همه طرف دید</h1>
<p>خریدار فرش، پیش از رو، پشت آن را نگاه می‌کند. اینجا هم همین کار شدنی است: هر اثر را بچرخانید، نزدیک شوید و فرش را روی زمین پهن کنید.</p>
<p>مدل‌ها با ابعاد واقعی ساخته شده‌اند و کنار هر اثر نوشته‌ایم جایش کجاست و کجا نیست.</p><a class="btn" href="shop.html">ورود به فروشگاه</a></div>
<img src="${img(by('silk'))}" alt="قلیچهٔ ابریشم محرابی" width="900" height="900"></article>`
});

const chan = () => [
  contact.phone && `<a class="btn" href="tel:${contact.phone}">تماس تلفنی</a>`, contact.whatsapp && `<a class="btn ghost" href="https://wa.me/${contact.whatsapp}">واتساپ</a>`,
  contact.telegram && `<a class="btn ghost" href="https://t.me/${contact.telegram}">تلگرام</a>`, contact.instagram && `<a class="btn ghost" href="https://www.instagram.com/${contact.instagram}">اینستاگرام</a>`,
  contact.email && `<a class="btn ghost" href="mailto:${contact.email}">ایمیل</a>`].filter(Boolean).join('');

export const contactPage = () => text({file: 'contact.html', title: 'تماس با دیهان | گالری صنایع دستی', desc: 'راه‌های تماس با گالری دیهان، نشانی، و پاسخ پرسش‌های رایج دربارهٔ شناسنامهٔ اصالت، ارسال و بازگشت.', schema: [faqLd(faqs)]}, 'تماس', `
<p>${esc(site.address)}${contact.hours ? `<br>${esc(contact.hours)}` : ''}</p>
${channels() ? `<div class="cta">${chan()}</div>` : '<p class="note">شمارهٔ تماس و شبکه‌های اجتماعی هنوز در این نسخهٔ پیش‌نمایش ثبت نشده‌اند.</p>'}
<h2>پیامتان را آماده کنید</h2><p>متن در همین مرورگر ساخته می‌شود و به جایی فرستاده نمی‌شود، مگر خودتان آن را بفرستید.</p>
<form id="msg" class="form" novalidate>
<div class="two"><p><label for="m-name">نام</label><input id="m-name" name="name" autocomplete="name" required minlength="2"><span class="err" id="e-m-name"></span></p>
<p><label for="m-about">موضوع</label><select id="m-about" name="about"><option>پرسش دربارهٔ یک اثر</option><option>سفارش و ارسال</option><option>بازگشت کالا</option><option>همکاری استادکاران</option></select></p></div>
<p><label for="m-text">پیام</label><textarea id="m-text" name="text" rows="5" required minlength="10"></textarea><span class="err" id="e-m-text"></span></p>
<button class="btn">ساختن متن پیام</button></form><div id="out" class="out" hidden tabindex="-1"></div>
<h2>پرسش‌های رایج</h2>${faqBlock(faqs)}`);

export const order = () => layout({
  file: 'order.html', noindex: true, title: 'ثبت سفارش | دیهان', desc: 'سبد خرید را مرور کنید، نشانی را بنویسید و خلاصهٔ سفارش را برای گالری دیهان بفرستید.',
  body: `<div class="wrap page order"><h1>سفارش شما</h1>
<div class="order-in"><form id="order" class="form" novalidate>
<p class="note">${channels() ? 'پرداخت آنلاین نداریم. خلاصهٔ سفارش ساخته می‌شود و با دکمهٔ آخر آن را برای ما می‌فرستید؛ بعد برای هماهنگی پرداخت و ارسال تماس می‌گیریم.' : 'این نسخه پیش‌نمایش است: خلاصهٔ سفارش ساخته می‌شود ولی به جایی فرستاده نمی‌شود و پرداختی هم انجام نمی‌گیرد.'}</p>
<div class="two"><p><label for="o-name">نام و نام خانوادگی</label><input id="o-name" name="name" autocomplete="name" required aria-describedby="e-o-name"><span class="err" id="e-o-name"></span></p>
<p><label for="o-phone">تلفن همراه</label><input id="o-phone" name="phone" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="09123456789" required aria-describedby="e-o-phone"><span class="err" id="e-o-phone"></span></p></div>
<p><label for="o-city">شهر</label><input id="o-city" name="city" autocomplete="address-level2" required aria-describedby="e-o-city"><span class="err" id="e-o-city"></span></p>
<p><label for="o-addr">نشانی کامل و کدپستی</label><textarea id="o-addr" name="addr" rows="3" autocomplete="street-address" required aria-describedby="e-o-addr"></textarea><span class="err" id="e-o-addr"></span></p>
<button class="btn">ساختن خلاصهٔ سفارش</button></form>
<div class="sum" id="order-sum"><noscript>برای دیدن سبد، جاوااسکریپت را روشن کنید.</noscript></div></div>
<div id="out" class="out" hidden tabindex="-1"></div></div>`
});

export const shipping = () => text({file: 'shipping.html', title: 'ارسال و بسته‌بندی | دیهان', desc: `هزینهٔ ارسال ${toman(rules.shipping)} و رایگان از ${million} میلیون تومان؛ بسته‌بندی چوبی ضربه‌گیر و بیمهٔ آثار شکستنی.`}, 'ارسال و بسته‌بندی', `
<table><caption class="sr">هزینهٔ ارسال</caption><tr><th scope="row">سفارش کمتر از ${million} میلیون تومان</th><td>${toman(rules.shipping)}</td></tr><tr><th scope="row">${million} میلیون تومان و بیشتر</th><td>رایگان</td></tr></table>
<h2>بسته‌بندی</h2><p>آثار شکستنی در جعبهٔ چوبی ضربه‌گیر فرستاده می‌شوند. شناسنامهٔ اصالت داخل همان جعبه است. فرش، قلیچه و گلیم لوله می‌شوند و تا نمی‌خورند.</p>
<h2>بیمه</h2><p>همهٔ مرسوله‌ها بیمه‌اند. هنگام تحویل، جعبه را پیش پیک باز کنید. اگر آسیبی دیدید، از جعبه و اثر عکس بگیرید و از ${reach} خبر بدهید.</p>
<h2>زمان</h2><p>آثاری که پس از سفارش ساخته می‌شوند، زمان ساختشان روی صفحهٔ همان اثر نوشته شده است. زمان حمل به شهر شما هنگام هماهنگی سفارش اعلام می‌شود.</p>${reviewed}`);

export const returns = () => text({file: 'returns.html', title: 'بازگشت کالا | دیهان', desc: `تا ${fa(rules.returnDays)} روز پس از تحویل، اگر اثر با آنچه دیده‌اید مغایرت داشت می‌توانید آن را برگردانید. شرایط و مراحل بازگشت.`}, 'بازگشت کالا', `
<p class="lead">تا ${fa(rules.returnDays)} روز پس از تحویل، اگر اثر با آنچه در سایت دیده‌اید مغایرت داشت، آن را برگردانید.</p>
<h2>چه چیزی مغایرت است</h2><ul><li>پرداخت، ابعاد یا مواد با سفارش یکی نباشد.</li><li>اثر شکسته، ترک‌خورده یا ناقص برسد.</li><li>شناسنامه همراه اثر نباشد یا شماره‌اش یکی نباشد.</li></ul>
<h2>چه چیزی مغایرت نیست</h2><p>تفاوت ملایم در رنگ پشم، سایهٔ لعاب، رگهٔ چوب و ضخامت خط‌ها، نشانهٔ کار دست است.</p>
<h2>مراحل</h2><ol><li>از اثر، جعبه و شناسنامه عکس بگیرید.</li><li>از ${reach} شمارهٔ یکتای اثر و توضیح کوتاهی بفرستید.</li><li>اثر را در همان بسته‌بندی برگردانید.</li></ol>${reviewed}`);

export const privacy = () => text({file: 'privacy.html', title: 'حریم خصوصی | دیهان', desc: 'این سایت حساب کاربری، کوکی تبلیغاتی و ابزار آمار ندارد. سبد خرید فقط در مرورگر خود شما نگه داشته می‌شود.'}, 'حریم خصوصی', `
<p class="lead">این سایت حساب کاربری، کوکی تبلیغاتی و ابزار آمارگیری ندارد.</p>
<h2>چه چیزی روی دستگاه شما می‌ماند</h2><ul><li>سبد خرید؛ فقط نام اثر، پرداخت و تعداد.</li><li>اینکه حرکت‌ها را خاموش کرده‌اید یا نه.</li></ul>
<h2>نام، تلفن و نشانی</h2><p>این‌ها ذخیره نمی‌شوند. در صفحهٔ سفارش فقط متن خلاصه را در مرورگر شما می‌سازند. ${channels() ? 'وقتی آن را با واتساپ، تلگرام یا ایمیل می‌فرستید، قوانین همان سرویس هم برقرار است.' : 'در این نسخهٔ پیش‌نمایش به جایی فرستاده نمی‌شوند.'}</p>
<h2>پاک کردن</h2><p>با پاک کردن دادهٔ این سایت از تنظیمات مرورگر، همهٔ این موارد حذف می‌شود.</p>${reviewed}`);

export const terms = () => text({file: 'terms.html', title: 'شرایط فروش | دیهان', desc: 'قیمت‌ها، ثبت سفارش، پرداخت، زمان ساخت و مسئولیت دو طرف در خرید آثار دست‌ساز از گالری دیهان.'}, 'شرایط فروش', `
<h2>قیمت</h2><p>قیمت‌ها به تومان و برای یک عدد است. هزینهٔ ارسال جدا و پیش از ساختن خلاصهٔ سفارش نشان داده می‌شود.</p>
<h2>سفارش</h2><p>ساختن خلاصهٔ سفارش در سایت، خرید قطعی نیست. سفارش وقتی قطعی است که گالری موجودی، زمان و مبلغ را تأیید کند. از هر پرداخت، حداکثر ${fa(rules.maxPerLine)} عدد در سبد جا می‌گیرد.</p>
<h2>پرداخت</h2><p>این سایت پرداخت آنلاین ندارد و هیچ‌وقت شمارهٔ کارت یا رمز نمی‌پرسد.</p>
<h2>کار دست</h2><p>مدل سه‌بعدی ابعاد و نقش را نشان می‌دهد. نمونه‌ها کمی با هم فرق دارند؛ این تفاوت‌ها ایراد نیست. مغایرت‌های واقعی در صفحهٔ <a href="returns.html">بازگشت کالا</a> تعریف شده‌اند.</p>${reviewed}`);

export const notFound = () => layout({
  file: '404.html', base: '\n<base href="/">', noindex: true, title: 'صفحه پیدا نشد | دیهان', desc: 'این نشانی در سایت دیهان وجود ندارد. از فهرست آثار ادامه دهید یا به صفحهٔ اصلی برگردید.',
  body: `<div class="wrap page"><h1>این طاق خالی است</h1><p>نشانی عوض شده یا اشتباه نوشته شده است.</p><div class="cta"><a class="btn" href="shop.html">همهٔ آثار</a><a class="btn ghost" href="index.html">صفحهٔ اصلی</a></div><ul class="grid">${products.slice(0, 3).map((p) => card(p, 9, 'h2')).join('')}</ul></div>`
});

export const pages = () => ({
  'index.html': home(), 'shop.html': shop(), 'about.html': about(), 'contact.html': contactPage(), 'order.html': order(),
  'shipping.html': shipping(), 'returns.html': returns(), 'privacy.html': privacy(), 'terms.html': terms(), '404.html': notFound(),
  'product.html': piece(products[0], 'product.html'), ...Object.fromEntries(products.map((p) => [href(p), piece(p)]))
});
