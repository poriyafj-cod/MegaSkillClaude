import {cats, channels, contact, daysRange, fa, products, rules, shippingFor, site, story, toman} from './site.mjs';
import {icon} from './icons.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const href = (p) => `piece-${p.slug}.html`;
const img = (p, f = 0, size = '') => `assets/img/${p.slug}-${f}${size}.webp`;
const million = fa(rules.freeShippingFrom / 1e6);
const abs = (u) => (site.url ? `${site.url}/${u}` : u);
const [minDays, maxDays] = daysRange();

const MARK = '<svg class="mark" width="40" height="40" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2.5 45.5 24 24 45.5 2.5 24Z" fill="#e3f0e8" stroke="#a8874e" stroke-width="1.2"/><path d="M24 8.4 28.6 19.4 39.6 24 28.6 28.6 24 39.6 19.4 28.6 8.4 24 19.4 19.4Z" fill="none" stroke="#17665c" stroke-width="1.4"/><path d="M24 16.5 31.5 24 24 31.5 16.5 24Z" fill="#b48d4e"/></svg>';

const org = () => ({'@context': 'https://schema.org', '@type': 'Organization', name: site.name, alternateName: 'Dihan Atelier', ...(site.url && {url: site.url, logo: abs('assets/img/icon-512.png')}), ...(contact.phone && {telephone: contact.phone}), ...(contact.email && {email: contact.email}), ...(contact.instagram && {sameAs: [`https://www.instagram.com/${contact.instagram}`]})});
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const NAV = [['shop.html', 'همهٔ آثار'], ['index.html#niches', 'طاقچه'], ['index.html#craft', 'از گِل تا گلدان'], ['about.html', 'دربارهٔ دیهان'], ['contact.html', 'تماس']];

export function layout({file, title, desc, body, cls = '', schema = [], og = 'assets/img/og.jpg', canonical = file, preload = '', base = '', noindex = false}) {
  const nav = NAV.map(([u, t]) => `<a href="${u}"${u === file ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">${base}
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#fbf8ef">${noindex ? '\n<meta name="robots" content="noindex">' : ''}${site.url && !noindex ? `\n<link rel="canonical" href="${abs(canonical === 'index.html' ? '' : canonical.replace('.html', ''))}">` : ''}
<meta property="og:type" content="website"><meta property="og:locale" content="fa_IR"><meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${abs(og)}">
<link rel="icon" href="assets/img/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="preload" href="assets/fonts/markazi.woff2" as="font" type="font/woff2" crossorigin>${preload}
<link rel="stylesheet" href="assets/css/style.css?v=__CSS__">
<script>document.documentElement.classList.add('js')</script>
<script src="assets/js/app.js?v=__APP__" data-scene="assets/js/scene.js?v=__SCENE__" defer></script>
${[org(), ...schema].map(ld).join('\n')}
</head>
<body class="${cls}">
${base ? '' : '<a class="skip-link" href="#main">پرش به محتوای اصلی</a>'}
<div class="announce" id="announce" role="region" aria-label="اطلاعیه"><p>ارسال رایگان از ${million} میلیون تومان</p><button type="button" aria-label="بستن این پیام">${icon('close', 16)}</button></div>
<header class="top">
  <a class="brand" href="index.html" aria-label="دیهان، صفحهٔ اصلی">${MARK}<span>${site.name}</span></a>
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
  <div class="foot-in">
    <div><a class="brand" href="index.html">${MARK}<span>${site.name}</span></a><p>گالری صنایع دستی ایران.<br>${esc(site.address)}</p></div>
    <nav aria-label="دسته‌ها"><h2>آثار</h2>${Object.entries(cats).map(([k, t]) => `<a href="shop.html?cat=${k}">${t}</a>`).join('')}</nav>
    <nav aria-label="خرید"><h2>خرید</h2><a href="shipping.html">ارسال و بسته‌بندی</a><a href="returns.html">بازگشت کالا</a><a href="terms.html">شرایط فروش</a><a href="privacy.html">حریم خصوصی</a></nav>
    <nav aria-label="گالری"><h2>گالری</h2><a href="about.html">دربارهٔ دیهان</a><a href="contact.html">تماس</a><button type="button" class="linkish" id="motion">توقف حرکت‌ها</button></nav>
  </div>
  <p class="foot-note">${channels() ? '' : 'این نسخه پیش‌نمایش است و هنوز سفارش نمی‌پذیرد. '}تصویرها و مدل‌های سه‌بعدی، رندر رایانه‌ای آثارند.</p>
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

const card = (p, i = 0, H = 'h3') => `<li class="card" data-cat="${p.cat}" data-price="${p.price}" data-order="${i}"><a href="${href(p)}">
  <span class="card-pic"><img src="${img(p, 0, '-480')}" alt="${esc(p.name)}، ${esc(p.finishes[0].n)}" width="480" height="480" ${i > 2 ? 'loading="lazy" ' : ''}decoding="async"><img class="alt" src="${img(p, 'b', '-480')}" alt="" width="480" height="480" loading="lazy" decoding="async"></span>
  <${H}>${p.name}</${H}><p>${p.origin}، ${fa(p.days)} روز کار</p><strong>${toman(p.price)}</strong></a>
  <button class="add" type="button" data-add="${p.id}" aria-label="افزودن ${esc(p.name)} به سبد">${icon('plus', 20)}</button></li>`;

const faqs = [
  ['شناسنامهٔ اصالت چه چیزی را نشان می‌دهد؟', 'نام استادکار، شهر، تاریخ ساخت و شمارهٔ یکتای اثر. این برگه همراه خود اثر فرستاده می‌شود.'],
  ['اثری که می‌رسد دقیقاً شبیه مدل سه‌بعدی است؟', 'فرم، ابعاد و نقش یکی است. ولی کار دست است؛ سایهٔ لعاب، ضخامت خط و رگهٔ چوب در هر نمونه کمی فرق می‌کند.'],
  ['هزینهٔ ارسال چقدر است؟', `${toman(rules.shipping)} برای هر سفارش. از ${million} میلیون تومان به بالا رایگان است.`],
  ['اگر با آنچه دیدم فرق داشت؟', `تا ${fa(rules.returnDays)} روز پس از تحویل می‌توانید اثر را به دلیل مغایرت برگردانید. جزئیات در صفحهٔ بازگشت کالا آمده است.`]
];
const faqBlock = (list) => `<div class="faq">${list.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
const faqLd = (list) => ({'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: a}}))});

/* ───────────────────────── home ───────────────────────── */
export function home() {
  const v = products[0];
  return layout({
    file: 'index.html', cls: 'home', title: 'دیهان | گالری سه‌بعدی صنایع دستی ایران',
    desc: 'گلدان، تنگ، مس قلمزنی، چراغ سفالی و خاتم؛ دست‌ساز میبد، اصفهان، کاشان و شیراز. هر اثر را پیش از خرید بچرخانید و از نزدیک ببینید.',
    preload: '\n<link rel="preload" as="image" href="assets/img/hero.webp" type="image/webp" fetchpriority="high">',
    schema: [faqLd(faqs), {'@context': 'https://schema.org', '@type': 'ItemList', itemListElement: products.map((p, i) => ({'@type': 'ListItem', position: i + 1, name: p.name, url: abs(href(p))}))}],
    body: `
<section class="hero" aria-labelledby="h1">
  <div class="hero-text">
    <h1 id="h1">پیش از خرید،<br><em>دورش بگردید</em></h1>
    <p>سفال، مس و خاتم از کارگاه‌های میبد، اصفهان، کاشان و شیراز؛ با ابعاد واقعی و از هر زاویه.</p>
    <div class="cta"><a class="btn" href="#niches">تماشای طاقچه</a><a class="btn ghost" href="shop.html">همهٔ آثار و قیمت‌ها</a></div>
  </div>
  <div class="hero-stage" id="hero-stage" data-tint="${v.finishes[0].c}">
    <img src="assets/img/hero.webp" alt="${esc(v.name)} روی سکوی هشت‌ضلعی در طاقی با کاشی فیروزه‌ای" width="1000" height="1100" fetchpriority="high">
    <canvas aria-hidden="true"></canvas>
  </div>
  <a class="hero-tag" href="${href(v)}"><span>${v.name}</span><b>${toman(v.price)}</b></a>
</section>

<section class="niches" id="niches" aria-labelledby="t-n">
  <header class="wrap"><h2 id="t-n">طاقچهٔ دیهان</h2><p>شش اثر، کنار هم و در مقیاس واقعی. یکی را انتخاب کنید تا نزدیک شوید.</p></header>
  <div class="wall" id="wall">
    <canvas aria-hidden="true"></canvas>
    <ul>${products.map((p, i) => `<li class="${p.back}"><a href="${href(p)}" data-i="${i}"><img src="${img(p, 0, '-480')}" alt="" width="480" height="480" loading="lazy" decoding="async"><span class="plate"><b>${p.name}</b><small>${toman(p.price)}</small></span></a></li>`).join('')}</ul>
    <aside class="panel" id="panel" aria-live="polite" hidden></aside>
  </div>
</section>

<section class="craft" id="craft" aria-labelledby="t-c" data-tint="${v.finishes[0].c}">
  <div class="craft-pin">
    <div class="craft-stage"><img src="assets/img/craft.webp" alt="گلدان نیمه‌کاره روی چرخ سفالگری" width="900" height="900" loading="lazy" decoding="async"><canvas aria-hidden="true"></canvas></div>
    <div class="craft-text">
      <h2 id="t-c">از گِل تا گلدان</h2>
      <ol>${story.map((s) => `<li><h3>${s.t}</h3><p>${s.d}</p></li>`).join('')}</ol>
      <div class="craft-bar" aria-hidden="true"><i></i></div>
    </div>
  </div>
</section>

<section class="trust wrap" aria-labelledby="t-t">
  <div class="cert-wrap"><div class="cert" id="cert">
    <div class="cert-head">${MARK}<div><b>شناسنامهٔ اصالت</b><small>نمونهٔ برگه</small></div></div>
    <dl><div><dt>اثر</dt><dd>${v.name}</dd></div><div><dt>استادکار</dt><dd class="blank">نام سازنده</dd></div><div><dt>شهر</dt><dd>${v.origin}</dd></div><div><dt>مواد</dt><dd>${v.material}</dd></div><div><dt>تاریخ ساخت</dt><dd class="blank">روز، ماه، سال</dd></div><div><dt>شمارهٔ یکتا</dt><dd class="blank">روی اثر و برگه یکی است</dd></div></dl>
  </div></div>
  <div class="trust-text">
    <h2 id="t-t">هر اثر با نام سازنده‌اش می‌رسد</h2>
    <p>هر قطعه بین ${fa(minDays)} تا ${fa(maxDays)} روز کار می‌برد. نام کسی که آن را ساخته باید همراهش بماند.</p>
    <ul>
      <li><b>جعبهٔ چوبی ضربه‌گیر</b> برای آثار شکستنی</li>
      <li><b>ارسال بیمه‌شده</b>، رایگان از ${million} میلیون تومان</li>
      <li><b>${fa(rules.returnDays)} روز فرصت بازگشت</b> اگر با آنچه دیدید فرق داشت</li>
    </ul>
    <a class="more" href="shipping.html">جزئیات ارسال و بسته‌بندی</a>
  </div>
</section>

<section class="wrap ask" aria-labelledby="t-f"><h2 id="t-f">پیش از سفارش</h2>${faqBlock(faqs)}</section>`
  });
}

/* ───────────────────────── shop ───────────────────────── */
export function shop() {
  const n = (k) => products.filter((p) => p.cat === k).length;
  return layout({
    file: 'shop.html', title: 'همهٔ آثار و قیمت‌ها | دیهان', desc: 'فهرست کامل آثار دیهان با قیمت، شهر سازنده و زمان ساخت: سفال و سرامیک، مس قلمزنی، خاتم و چراغ سفالی.',
    schema: [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'خانه', item: abs('index.html')}, {'@type': 'ListItem', position: 2, name: 'آثار', item: abs('shop.html')}]}],
    body: `<div class="wrap page"><header class="page-head"><h1>همهٔ آثار</h1><p>${fa(products.length)} اثر، هر کدام در سه پرداخت.</p></header>
<div class="tools" role="group" aria-label="فیلتر و مرتب‌سازی"><div class="chips">
<button type="button" data-cat="all" aria-pressed="true">همه</button>${Object.entries(cats).map(([k, t]) => `<button type="button" data-cat="${k}" aria-pressed="false">${t} <i>${fa(n(k))}</i></button>`).join('')}</div>
<label>ترتیب <select id="sort"><option value="">پیشنهادی</option><option value="price-asc">ارزان به گران</option><option value="price-desc">گران به ارزان</option></select></label></div>
<p class="sr" id="count" aria-live="polite"></p><ul class="grid" id="grid">${products.map((p, i) => card(p, i, 'h2')).join('')}</ul></div>`
  });
}

/* ───────────────────────── product ───────────────────────── */
export function piece(p, file = href(p)) {
  const others = products.filter((x) => x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 3);
  const q = [['زمان ساخت چقدر است؟', `ساخت این اثر حدود ${fa(p.days)} روز کار می‌برد.`], ['چطور نگه‌داری کنم؟', p.care], ['هزینهٔ ارسال این اثر چقدر است؟', shippingFor(p.price) ? `${toman(rules.shipping)}. با رسیدن سبد به ${million} میلیون تومان رایگان می‌شود.` : 'رایگان است.'], ['می‌توانم برگردانم؟', `بله، تا ${fa(rules.returnDays)} روز پس از تحویل اگر با آنچه دیده‌اید مغایرت داشته باشد.`]];
  const main = href(p);
  return layout({
    file, canonical: main, noindex: file !== main, cls: 'product', title: `${p.name} — ${cats[p.cat]} | دیهان`, desc: `${p.desc} ${p.dims}، ${p.material}. ساخت ${p.origin}. ${toman(p.price)}.`, og: `assets/img/${p.slug}-og.jpg`,
    preload: `\n<link rel="preload" as="image" href="${img(p)}" type="image/webp" fetchpriority="high">`,
    schema: [
      {'@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.desc, sku: p.id, category: cats[p.cat], material: p.material, image: [abs(img(p)), abs(img(p, 'b'))], brand: {'@type': 'Brand', name: site.name}, offers: {'@type': 'Offer', price: String(p.price * 10), priceCurrency: 'IRR', url: abs(main)}},
      {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['خانه', 'index.html'], [cats[p.cat], `shop.html?cat=${p.cat}`], [p.name, main]].map(([name, u], i) => ({'@type': 'ListItem', position: i + 1, name, item: abs(u)}))}, faqLd(q)],
    body: `<div class="wrap pdp" data-piece="${p.id}">
<div class="stage" id="stage">
  <div class="stage-view"><img id="still" src="${img(p)}" alt="${esc(p.name)}، ${esc(p.finishes[0].n)}" width="900" height="900" fetchpriority="high">
  <canvas tabindex="0" role="img" aria-label="مدل سه‌بعدی ${esc(p.name)}؛ با کلیدهای جهت بچرخانید و با + و − بزرگ و کوچک کنید" hidden></canvas><div class="over" id="over"></div></div>
  <div class="stage-bar" id="bar" hidden>
    <button type="button" data-do="spin" aria-pressed="true">${icon('spin')}<span>چرخش</span></button><button type="button" data-do="dims" aria-pressed="false">${icon('ruler')}<span>ابعاد</span></button>${p.type === 'box' ? `<button type="button" data-do="open" aria-pressed="false">${icon('lid')}<span>باز کردن در</span></button>` : ''}
    <span class="gap"></span><button type="button" data-do="out">${icon('minus')}<span class="sr">کوچک‌تر</span></button><button type="button" data-do="in">${icon('plus')}<span class="sr">بزرگ‌تر</span></button><button type="button" data-do="reset">${icon('reset')}<span class="sr">بازگشت به نمای اول</span></button></div>
  <button type="button" class="btn ghost start3d" id="start3d" hidden>${icon('cube')} نمایش سه‌بعدی</button>
</div>
<div class="info">
  <nav class="crumbs" aria-label="مسیر"><a href="shop.html">آثار</a><a href="shop.html?cat=${p.cat}">${cats[p.cat]}</a></nav>
  <h1>${p.name}</h1><p class="lead">${p.desc}</p>
  <p class="price">${toman(p.price)}</p>
  <fieldset class="finish"><legend>پرداخت: <b id="finish-name">${p.finishes[0].n}</b></legend>${p.finishes.map((f, i) => `<label><input type="radio" name="finish" value="${i}"${i ? '' : ' checked'}><i style="--c:${f.s || f.c}"></i><span class="sr">${f.n}</span></label>`).join('')}</fieldset>
  <div class="buy"><button class="btn" type="button" id="buy">افزودن به سبد</button><p>${shippingFor(p.price) ? `ارسال ${toman(rules.shipping)}` : 'ارسال رایگان'}، بیمه‌شده در جعبهٔ چوبی</p></div>
  <dl class="specs"><div><dt>ساخت</dt><dd>${p.origin}</dd></div><div><dt>مواد</dt><dd>${p.material}</dd></div><div><dt>ابعاد</dt><dd>${p.dims}</dd></div><div><dt>زمان ساخت</dt><dd>${fa(p.days)} روز</dd></div><div><dt>همراه اثر</dt><dd>شناسنامهٔ اصالت با شمارهٔ یکتا</dd></div></dl>
  <div class="fits"><div><h2>جایش کجاست</h2><p>${p.fit}</p></div><div><h2>جایش کجا نیست</h2><p>${p.unfit}</p></div></div>
</div></div>
<section class="near wrap" aria-labelledby="t-near"><img src="${img(p, 'b')}" alt="${esc(p.name)} از زاویه‌ای دیگر" width="900" height="900" loading="lazy" decoding="async"><div><h2 id="t-near">از نزدیک</h2><ul>${p.spots.map((s) => `<li><b>${s.t}</b>${s.d}</li>`).join('')}</ul></div></section>
<section class="wrap ask" aria-labelledby="t-f"><h2 id="t-f">پرسش‌های این اثر</h2>${faqBlock(q)}</section>
<section class="wrap rel" aria-labelledby="t-r"><h2 id="t-r">کنار این بنشیند</h2><ul class="grid">${others.map((x) => card(x, 9)).join('')}</ul></section>
<div class="buybar" id="buybar"><span><b>${p.name}</b><small>${toman(p.price)}</small></span><button class="btn" type="button">افزودن به سبد</button></div>`
  });
}

/* ───────────────────────── text pages ───────────────────────── */
const text = (o, h, inner) => layout({...o, body: `<article class="wrap prose"><h1>${h}</h1>${inner}</article>`});
const reviewed = `<p class="fine">آخرین بازبینی: ${site.reviewed}</p>`;
const reach = `<a href="contact.html">صفحهٔ تماس</a>`;

export const about = () => layout({
  file: 'about.html', title: 'دربارهٔ دیهان | گالری صنایع دستی ایران', desc: 'دیهان آثار دست‌ساز سفال، مس، خاتم و روشنایی را با مدل سه‌بعدی و ابعاد واقعی نشان می‌دهد تا پیش از خرید بدانید چه می‌گیرید.',
  body: `<article class="wrap about"><div><h1>چیزی که با دست ساخته شده را باید از همه طرف دید</h1>
<p>عکس، بهترین زاویهٔ یک اثر را نشان می‌دهد. دیهان همهٔ زاویه‌ها را نشان می‌دهد. مدل هر اثر با ابعاد واقعی ساخته شده تا بدانید روی میز شما چقدر جا می‌گیرد، دسته‌اش چطور به بدنه می‌رسد و نقش پشتش چیست.</p></div>
<img src="${img(products[4], 'b')}" alt="جعبهٔ خاتم با درِ باز و آستر مخمل" width="900" height="900"></article>
<section class="wrap three" aria-labelledby="t-w"><h2 id="t-w">سه قاعدهٔ کار ما</h2><ul>
<li><b>نام سازنده می‌ماند.</b> هر اثر شناسنامه‌ای با نام استادکار، شهر، تاریخ و شمارهٔ یکتا دارد.</li>
<li><b>زمان ساخت پنهان نیست.</b> از ${fa(minDays)} روز برای چراغ سفالی تا ${fa(maxDays)} روز برای جعبهٔ خاتم؛ روی صفحهٔ هر اثر نوشته شده است.</li>
<li><b>می‌گوییم به کار چه کسی نمی‌آید.</b> کاسهٔ مسی برای پخت‌وپز نیست و خاتم کنار شوفاژ دوام نمی‌آورد.</li></ul>
<a class="btn" href="shop.html">دیدن آثار</a></section>`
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
<h2>بسته‌بندی</h2><p>آثار شکستنی در جعبهٔ چوبی ضربه‌گیر فرستاده می‌شوند. شناسنامهٔ اصالت داخل همان جعبه است.</p>
<h2>بیمه</h2><p>همهٔ مرسوله‌ها بیمه‌اند. هنگام تحویل، جعبه را پیش پیک باز کنید. اگر آسیبی دیدید، از جعبه و اثر عکس بگیرید و از ${reach} خبر بدهید.</p>
<h2>زمان</h2><p>زمان ساخت روی صفحهٔ هر اثر نوشته شده و بین ${fa(minDays)} تا ${fa(maxDays)} روز است. زمان حمل به شهر شما هنگام هماهنگی سفارش اعلام می‌شود.</p>${reviewed}`);

export const returns = () => text({file: 'returns.html', title: 'بازگشت کالا | دیهان', desc: `تا ${fa(rules.returnDays)} روز پس از تحویل، اگر اثر با آنچه دیده‌اید مغایرت داشت می‌توانید آن را برگردانید. شرایط و مراحل بازگشت.`}, 'بازگشت کالا', `
<p class="lead">تا ${fa(rules.returnDays)} روز پس از تحویل، اگر اثر با آنچه در سایت دیده‌اید مغایرت داشت، آن را برگردانید.</p>
<h2>چه چیزی مغایرت است</h2><ul><li>پرداخت، ابعاد یا مواد با سفارش یکی نباشد.</li><li>اثر شکسته، ترک‌خورده یا ناقص برسد.</li><li>شناسنامه همراه اثر نباشد یا شماره‌اش یکی نباشد.</li></ul>
<h2>چه چیزی مغایرت نیست</h2><p>تفاوت ملایم در سایهٔ لعاب، رگهٔ چوب و ضخامت خط‌ها، نشانهٔ کار دست است.</p>
<h2>مراحل</h2><ol><li>از اثر، جعبه و شناسنامه عکس بگیرید.</li><li>از ${reach} شمارهٔ یکتای اثر و توضیح کوتاهی بفرستید.</li><li>اثر را در همان جعبهٔ چوبی برگردانید.</li></ol>${reviewed}`);

export const privacy = () => text({file: 'privacy.html', title: 'حریم خصوصی | دیهان', desc: 'این سایت حساب کاربری، کوکی تبلیغاتی و ابزار آمار ندارد. سبد خرید فقط در مرورگر خود شما نگه داشته می‌شود.'}, 'حریم خصوصی', `
<p class="lead">این سایت حساب کاربری، کوکی تبلیغاتی و ابزار آمارگیری ندارد.</p>
<h2>چه چیزی روی دستگاه شما می‌ماند</h2><ul><li>سبد خرید؛ فقط نام اثر، پرداخت و تعداد.</li><li>اینکه پیام بالای صفحه را بسته‌اید یا حرکت‌ها را خاموش کرده‌اید.</li></ul>
<h2>نام، تلفن و نشانی</h2><p>این‌ها ذخیره نمی‌شوند. در صفحهٔ سفارش فقط متن خلاصه را در مرورگر شما می‌سازند. ${channels() ? 'وقتی آن را با واتساپ، تلگرام یا ایمیل می‌فرستید، قوانین همان سرویس هم برقرار است.' : 'در این نسخهٔ پیش‌نمایش به جایی فرستاده نمی‌شوند.'}</p>
<h2>پاک کردن</h2><p>با پاک کردن دادهٔ این سایت از تنظیمات مرورگر، همهٔ این موارد حذف می‌شود.</p>${reviewed}`);

export const terms = () => text({file: 'terms.html', title: 'شرایط فروش | دیهان', desc: 'قیمت‌ها، ثبت سفارش، پرداخت، زمان ساخت و مسئولیت دو طرف در خرید آثار دست‌ساز از گالری دیهان.'}, 'شرایط فروش', `
<h2>قیمت</h2><p>قیمت‌ها به تومان و برای یک عدد است. هزینهٔ ارسال جدا و پیش از ساختن خلاصهٔ سفارش نشان داده می‌شود.</p>
<h2>سفارش</h2><p>ساختن خلاصهٔ سفارش در سایت، خرید قطعی نیست. سفارش وقتی قطعی است که گالری موجودی، زمان و مبلغ را تأیید کند. از هر پرداخت، حداکثر ${fa(rules.maxPerLine)} عدد در سبد جا می‌گیرد.</p>
<h2>پرداخت</h2><p>این سایت پرداخت آنلاین ندارد و هیچ‌وقت شمارهٔ کارت یا رمز نمی‌پرسد.</p>
<h2>کار دست</h2><p>مدل سه‌بعدی ابعاد و نقش را نشان می‌دهد. نمونه‌ها کمی با هم فرق دارند؛ این تفاوت‌ها ایراد نیست. مغایرت‌های واقعی در صفحهٔ <a href="returns.html">بازگشت کالا</a> تعریف شده‌اند.</p>${reviewed}`);

export const notFound = () => layout({
  file: '404.html', base: '\n<base href="/">', noindex: true, title: 'صفحه پیدا نشد | دیهان', desc: 'این نشانی در سایت دیهان وجود ندارد. از فهرست آثار ادامه دهید یا به صفحهٔ اصلی برگردید.',
  body: `<div class="wrap page"><h1>این طاقچه خالی است</h1><p>نشانی عوض شده یا اشتباه نوشته شده است.</p><div class="cta"><a class="btn" href="shop.html">همهٔ آثار</a><a class="btn ghost" href="index.html">صفحهٔ اصلی</a></div><ul class="grid">${products.slice(0, 3).map((p) => card(p, 9, 'h2')).join('')}</ul></div>`
});

export const pages = () => ({
  'index.html': home(), 'shop.html': shop(), 'about.html': about(), 'contact.html': contactPage(), 'order.html': order(),
  'shipping.html': shipping(), 'returns.html': returns(), 'privacy.html': privacy(), 'terms.html': terms(), '404.html': notFound(),
  'product.html': piece(products[0], 'product.html'), ...Object.fromEntries(products.map((p) => [href(p), piece(p)]))
});
