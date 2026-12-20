/** Non-React page behaviors: announcement, header, reveals, parallax, tilt, countdown,
 *  product variants/gallery/swap, add-to-cart delegation, forms, motion toggle, mobile bar. */
import * as cart from './cart';
import { bySlug, products, site, type Product } from './data';
import { discountPct, fa, money } from './fa';
import { copyText, motionOff, qs, qsa, toast } from './ui';
import { setProductScene } from '../scenes/index';

/* ---------- announcement ---------- */
function initAnnouncement(): void {
  const bar = qs<HTMLElement>('[data-announcement]');
  if (!bar) return;
  try {
    if (localStorage.getItem('ara_ann') === 'closed') bar.classList.add('is-hidden');
  } catch {
    /* ignore */
  }
  qs<HTMLButtonElement>('[data-announcement-close]')?.addEventListener('click', () => {
    bar.classList.add('is-hidden');
    try {
      localStorage.setItem('ara_ann', 'closed');
    } catch {
      /* ignore */
    }
  });
  qsa<HTMLButtonElement>('[data-copy]').forEach((btn) =>
    btn.addEventListener('click', () => copyText(btn.dataset.copy ?? ''))
  );
}

/* ---------- header collapse ---------- */
function initHeader(): void {
  const header = qs<HTMLElement>('[data-header]');
  if (!header) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
  // close mobile menu on Escape / link click
  const nav = qs<HTMLDetailsElement>('[data-nav-mobile]');
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav?.open) nav.open = false;
  });
  nav?.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) nav.open = false;
  });
}

/* ---------- reveals ---------- */
function initReveals(): void {
  const els = qsa<HTMLElement>('[data-reveal]');
  if (!els.length) return;
  if (motionOff()) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
  );
  els.forEach((el) => io.observe(el));
}

/* ---------- parallax (≤ 8% shift) ---------- */
function initParallax(): void {
  const els = qsa<HTMLElement>('[data-parallax]');
  if (!els.length || motionOff()) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    if (motionOff()) return;
    const vh = window.innerHeight;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const factor = parseFloat(el.dataset.parallax || '0.05');
      const center = r.top + r.height / 2 - vh / 2;
      const shift = Math.max(-36, Math.min(36, -center * factor));
      el.style.setProperty('--py', shift.toFixed(1));
    }
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}

/* ---------- card tilt (≤ 8°, springy return) ---------- */
function initTilt(): void {
  if (motionOff() || !window.matchMedia('(pointer: fine)').matches) return;
  for (const el of qsa<HTMLElement>('[data-tilt]')) {
    if (el.dataset.tiltBound) continue;
    el.dataset.tiltBound = '1';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      el.style.setProperty('--rx', `${(-ny * 6).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(nx * 7).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  }
}

/* ---------- countdown (fixed end date, honest ended-state) ---------- */
function initCountdown(): void {
  const el = qs<HTMLElement>('[data-countdown]');
  if (!el) return;
  const end = new Date(el.dataset.end || '').getTime();
  const endedBox = qs<HTMLElement>('[data-camp-ended]');
  const showEnded = () => {
    el.hidden = true;
    if (endedBox) endedBox.hidden = false;
  };
  if (!Number.isFinite(end)) return;
  if (Date.now() >= end) {
    showEnded();
    return;
  }
  const cells = {
    d: qs<HTMLElement>('[data-cd="d"]', el),
    h: qs<HTMLElement>('[data-cd="h"]', el),
    m: qs<HTMLElement>('[data-cd="m"]', el),
    s: qs<HTMLElement>('[data-cd="s"]', el),
  };
  const tick = () => {
    const left = end - Date.now();
    if (left <= 0) {
      showEnded();
      window.clearInterval(timer);
      return;
    }
    if (cells.d) cells.d.textContent = fa(Math.floor(left / 86400000));
    if (cells.h) cells.h.textContent = fa(String(Math.floor(left / 3600000) % 24).padStart(2, '0'));
    if (cells.m) cells.m.textContent = fa(String(Math.floor(left / 60000) % 60).padStart(2, '0'));
    if (cells.s) cells.s.textContent = fa(String(Math.floor(left / 1000) % 60).padStart(2, '0'));
  };
  tick();
  const timer = window.setInterval(tick, 1000);
}

/* ---------- motion toggle (footer a11y control) ---------- */
function initMotionToggle(): void {
  const btn = qs<HTMLButtonElement>('[data-motion-toggle]');
  if (!btn) return;
  const mediaReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const apply = (off: boolean) => {
    document.documentElement.classList.toggle('motion-off', off);
    btn.setAttribute('aria-pressed', String(off));
    btn.textContent = off ? 'فعال‌کردن انیمیشن‌ها' : 'توقف انیمیشن‌ها';
    try {
      localStorage.setItem('ara_motion', off ? 'off' : 'on');
    } catch {
      /* ignore */
    }
    (window as unknown as { araScroll?: { setEnabled(on: boolean): void } }).araScroll?.setEnabled(!off);
    qsa<HTMLElement>('[data-toggle-3d], [data-spin-hint]').forEach((el) => {
      el.style.display = off ? 'none' : '';
    });
    if (!off) {
      (window as unknown as { araScenes?: { ensure(): void } }).araScenes?.ensure();
    }
  };
  let saved: string | null = null;
  try {
    saved = localStorage.getItem('ara_motion');
  } catch {
    /* ignore */
  }
  apply(mediaReduce || saved === 'off');
  btn.addEventListener('click', () => {
    const turningOn = document.documentElement.classList.contains('motion-off');
    if (turningOn && mediaReduce) {
      toast('سیستم شما «کاهش حرکت» را روشن دارد؛ برای انیمیشن از تنظیمات سیستم/مرورگر تغییرش ده.');
      return;
    }
    apply(!turningOn);
  });
}

/* ---------- add to cart (delegated) ---------- */
function initAddButtons(): void {
  document.addEventListener('click', (e) => {
    const btn = (e.target as Element | null)?.closest?.<HTMLElement>('[data-add]');
    if (!btn || btn.hasAttribute('disabled')) return;
    const slug = btn.dataset.add;
    if (!slug) return;
    const page = btn.closest<HTMLElement>('[data-product-page]');
    if (page) {
      const size = page.dataset.size;
      if (!size) {
        toast('اول سایز را انتخاب کن');
        qs<HTMLElement>('[data-sizes]')?.scrollIntoView({ block: 'center', behavior: motionOff() ? 'auto' : 'smooth' });
        qs<HTMLButtonElement>('[data-sizes] .size-chip:not(.is-out)')?.focus();
        return;
      }
      cart.add(slug, page.dataset.color, size);
    } else {
      cart.add(slug);
    }
    toast('به سبد اضافه شد ✓');
    const icon = qs<HTMLElement>('.cart-btn');
    if (icon) {
      icon.classList.add('is-bump');
      window.setTimeout(() => icon.classList.remove('is-bump'), 480);
    }
  });
}

/* ---------- product page: variants, thumbs, swap ---------- */
const priceHTML = (p: Product, big = false): string => {
  const off = discountPct(p.price, p.oldPrice);
  return `<span class="price${big ? ' price-lg' : ''}"><span class="price-now">${money(p.price)}</span>${
    p.oldPrice ? `<s class="price-old">${money(p.oldPrice)}</s><span class="price-off">${fa(off)}٪</span>` : ''
  }</span>`;
};

const cardHTML = (x: Product): string => {
  const off = discountPct(x.price, x.oldPrice);
  const badges = [
    x.oldPrice ? `<span class="badge badge-sale">${fa(off)}٪ تخفیف</span>` : '',
    x.isNew ? '<span class="badge badge-new">جدید</span>' : '',
    x.low ? '<span class="badge badge-low">موجودی کم</span>' : '',
  ]
    .filter(Boolean)
    .slice(0, 2)
    .join('');
  const src = (w: number) => `/img/products/${x.slug}-${w}.webp`;
  return `<li class="product-card" data-tilt data-slug="${x.slug}">
  <a class="pc-link" href="product.html?p=${x.slug}">
    <span class="pc-media">
      <img src="${src(768)}" alt="${x.alt}" width="768" height="960" loading="lazy" decoding="async"
        srcset="${src(480)} 480w, ${src(768)} 768w, ${src(1080)} 1080w"
        sizes="(min-width:1200px) 25vw, (min-width:900px) 33vw, (min-width:480px) 50vw, 90vw">
      ${badges ? `<span class="pc-badges">${badges}</span>` : ''}
    </span>
    <h3 class="pc-name">${x.name}</h3>
  </a>
  <div class="pc-meta">${priceHTML(x)}<span class="pc-colors" aria-hidden="true">${x.colors
    .map((c) => `<i style="--sw:${c.hex}"></i>`)
    .join('')}</span></div>
  <button class="btn btn-quick" type="button" data-add="${x.slug}">افزودن سریع</button>
</li>`;
};

const productCode = (slug: string): string =>
  slug
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 6)
    .replace(/[a-z]/g, (c) => String(c.charCodeAt(0) - 96))
    .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

function swapProduct(p: Product): void {
  const page = qs<HTMLElement>('[data-product-page]');
  if (!page) return;

  document.title = `${p.name} — ${p.cat_fa} | ${site.brand_fa}`;
  const h1 = qs<HTMLHeadingElement>('h1', page);
  if (h1) h1.textContent = p.name;
  const cat = qs<HTMLElement>('[data-p-cat]', page);
  if (cat) cat.textContent = `${p.cat_fa} · کد ${productCode(p.slug)}`;
  const price = qs<HTMLElement>('[data-p-price]', page);
  if (price) price.innerHTML = priceHTML(p, true);
  const priceM = qs<HTMLElement>('[data-p-price-mobile]', page);
  if (priceM) priceM.innerHTML = priceHTML(p);
  const desc = qs<HTMLElement>('[data-p-desc]', page);
  if (desc) desc.textContent = p.desc;

  // crumbs last element
  const crumbs = qs<HTMLElement>('.crumbs', page);
  if (crumbs) {
    const links = crumbs.querySelectorAll('a');
    if (links[2]) links[2].setAttribute('href', `shop.html?cat=${p.cat}`);
    if (links[2]) links[2].textContent = p.cat_fa;
    const last = crumbs.querySelector('span:last-child');
    if (last) last.textContent = p.name;
  }

  // variants
  const colors = qs<HTMLElement>('[data-colors]', page);
  if (colors)
    colors.innerHTML = p.colors
      .map(
        (c, i) => `<button type="button" class="swatch${i === 0 ? ' is-on' : ''}" role="radio" aria-checked="${
          i === 0
        }" data-color="${i}" style="--sw:${c.hex}"><i></i><span>${c.name}</span></button>`
      )
      .join('');
  const sizes = qs<HTMLElement>('[data-sizes]', page);
  if (sizes)
    sizes.innerHTML = p.sizes
      .map(
        (s) => `<button type="button" class="size-chip${s.stock ? '' : ' is-out'}"${
          s.stock ? '' : ' disabled title="ناموجود" aria-disabled="true"'
        } role="radio" aria-checked="false" data-size="${s.label}">${s.label}${
          s.stock ? '' : ' <s>ناموجود</s>'
        }</button>`
      )
      .join('');
  const hint = qs<HTMLElement>('[data-variant-hint]', page);
  if (hint) hint.textContent = 'رنگ و سایز را انتخاب کن.';
  delete page.dataset.size;
  page.dataset.color = p.colors[0].name;

  // stock line
  const stock = qs<HTMLElement>('[data-p-stock]', page);
  if (stock)
    stock.textContent = p.sizes.some((s) => s.stock)
      ? 'موجود در انبار — ارسال ۲ تا ۴ روز کاری (تهران)'
      : 'فعلاً ناموجود — از صفحهٔ تماس خبر بده';

  // details
  const specs = qs<HTMLElement>('[data-p-specs]', page);
  if (specs)
    specs.innerHTML = `<table class="spec-table"><caption class="sr-only">مشخصات فنی ${p.name}</caption><tbody>${p.specs
      .map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`)
      .join('')}</tbody></table>`;
  const fitFor = qs<HTMLElement>('[data-p-fitfor]', page);
  if (fitFor) fitFor.innerHTML = `<b>مناسب:</b> ${p.fitFor}`;
  const fitNot = qs<HTMLElement>('[data-p-fitnot]', page);
  if (fitNot) fitNot.innerHTML = `<b>مناسب نیست:</b> ${p.fitNot}`;
  const care = qs<HTMLElement>('[data-p-care]', page);
  if (care) care.textContent = p.care;

  // gallery
  const main = qs<HTMLImageElement>('[data-main-img]', page);
  if (main) {
    main.src = `/img/products/${p.slug}-1080.webp`;
    main.alt = p.alt;
  }
  const thumbs = qs<HTMLElement>('[data-thumbs]', page);
  if (thumbs) {
    const crops: [string, string][] = [
      ['', 'نمای کامل'],
      ['-top', 'یقه و شانه'],
      ['-hem', 'لبه و دوخت'],
    ];
    thumbs.innerHTML = crops
      .map(
        ([mod, label], i) =>
          `<button type="button" class="thumb${i === 0 ? ' is-on' : ''}" data-thumb="${i}" aria-label="${label}"><img src="/img/products/${p.slug}${mod}-480.webp" alt="" width="120" height="150" loading="lazy" decoding="async"></button>`
      )
      .join('');
  }

  // related
  const relGrid = qs<HTMLElement>('.related .product-grid');
  if (relGrid) {
    const list = products.filter((x) => x.cat === p.cat && x.slug !== p.slug).slice(0, 4);
    const fill = products
      .filter((x) => x.slug !== p.slug && x.cat !== p.cat)
      .slice(0, 4 - list.length);
    relGrid.innerHTML = [...list, ...fill].map(cardHTML).join('');
    initTilt();
  }

  // JSON-LD (Product)
  for (const script of qsa<HTMLScriptElement>('script[type="application/ld+json"]')) {
    if (script.textContent?.includes('"@type":"Product"') || script.textContent?.includes('"@type": "Product"')) {
      const old = JSON.parse(script.textContent) as { offers?: { url?: string } };
      if (old.offers) old.offers.url = `${site.url}/product.html?p=${p.slug}`;
      script.textContent = JSON.stringify(old);
      // replace product-specific fields wholesale for correctness
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: p.name,
        sku: p.slug,
        description: p.desc,
        image: [`${site.url}/img/products/${p.slug}-1080.webp`],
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
      });
    }
  }

  page.dataset.slug = p.slug;
  setProductScene(p.slug, p.colors[0].hex);
}

function initProductPage(): void {
  const page = qs<HTMLElement>('[data-product-page]');
  if (!page) return;
  page.dataset.color = page.dataset.color ?? '';

  // delegation: colors / sizes / thumbs
  document.addEventListener('click', (e) => {
    const t = (e.target as Element | null)?.closest?.('[data-color], [data-size], [data-thumb]');
    if (!t || !page.contains(t)) return;

    const sw = t.closest<HTMLElement>('[data-color]');
    if (sw) {
      const idx = Number(sw.dataset.color);
      const p = bySlug(page.dataset.slug || '');
      const color = p?.colors[idx];
      qsa<HTMLElement>('[data-color]', page).forEach((s) => {
        s.classList.toggle('is-on', s === sw);
        s.setAttribute('aria-checked', String(s === sw));
      });
      if (color) {
        page.dataset.color = color.name;
        setProductScene(page.dataset.slug || '', color.hex);
      }
      return;
    }

    const sz = t.closest<HTMLElement>('[data-size]');
    if (sz && !sz.hasAttribute('disabled')) {
      qsa<HTMLElement>('[data-size]', page).forEach((s) => {
        s.classList.toggle('is-on', s === sz);
        s.setAttribute('aria-checked', String(s === sz));
      });
      page.dataset.size = sz.dataset.size || '';
      const hint = qs<HTMLElement>('[data-variant-hint]', page);
      if (hint) hint.textContent = `سایز ${page.dataset.size} انتخاب شد ✓`;
      return;
    }

    const th = t.closest<HTMLElement>('[data-thumb]');
    if (th) {
      const i = Number(th.dataset.thumb);
      const slug = page.dataset.slug || '';
      const main = qs<HTMLImageElement>('[data-main-img]', page);
      qsa<HTMLElement>('[data-thumb]', page).forEach((s) => s.classList.toggle('is-on', s === th));
      if (main) {
        const mod = i === 0 ? '-1080' : i === 1 ? '-top-768' : '-hem-768';
        main.src = `/img/products/${slug}${mod}.webp`;
      }
    }
  });

  // ?p= swap
  const slug = new URLSearchParams(location.search).get('p');
  if (slug && slug !== page.dataset.slug) {
    const p = bySlug(slug);
    if (p) swapProduct(p);
  }
}

/* ---------- shop filters ---------- */
function initShop(): void {
  const grid = qs<HTMLElement>('#shop-grid');
  if (!grid) return;
  const count = qs<HTMLElement>('[data-result-count]');
  const empty = qs<HTMLElement>('[data-empty]');
  const chips = qsa<HTMLButtonElement>('[data-filter-cat], [data-filter-tag]');
  const sortSel = qs<HTMLSelectElement>('[data-sort]');
  const params = new URLSearchParams(location.search);
  const state = { cat: params.get('cat') || '', tag: params.get('tag') || '', sort: params.get('sort') || '' };

  const apply = (push: boolean) => {
    const items = products.filter((p) => {
      if (state.cat && p.cat !== state.cat) return false;
      if (state.tag === 'sale' && !p.oldPrice) return false;
      if (state.tag === 'new' && !p.isNew) return false;
      return true;
    });
    const sorted = [...items];
    if (state.sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (state.sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (state.sort === 'new') sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));

    grid.innerHTML = '';
    const ul = grid; // grid IS the ul
    ul.innerHTML = sorted
      .map(
        (p, i) =>
          `<li class="product-card" data-tilt data-slug="${p.slug}"><a class="pc-link" href="product.html?p=${p.slug}"><span class="pc-media"><img src="/img/products/${p.slug}-768.webp" alt="${p.alt}" width="768" height="960" ${i < 4 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" srcset="/img/products/${p.slug}-480.webp 480w, /img/products/${p.slug}-768.webp 768w, /img/products/${p.slug}-1080.webp 1080w" sizes="(min-width:1200px) 25vw, (min-width:900px) 33vw, (min-width:480px) 50vw, 90vw"></span><h3 class="pc-name">${p.name}</h3></a><div class="pc-meta">${priceHTML(p)}<span class="pc-colors" aria-hidden="true">${p.colors
          .map((c) => `<i style="--sw:${c.hex}"></i>`)
          .join('')}</span></div><button class="btn btn-quick" type="button" data-add="${p.slug}">افزودن سریع</button></li>`
      )
      .join('');

    if (count) count.textContent = `${fa(sorted.length)} محصول نمایش داده شد`;
    if (empty) empty.hidden = sorted.length > 0;

    chips.forEach((c) => {
      const on = c.dataset.filterCat !== undefined ? state.cat === c.dataset.filterCat : state.tag === c.dataset.filterTag;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', String(on));
    });
    if (sortSel) sortSel.value = state.sort;

    if (push) {
      const q = new URLSearchParams();
      if (state.cat) q.set('cat', state.cat);
      if (state.tag) q.set('tag', state.tag);
      if (state.sort) q.set('sort', state.sort);
      const url = q.toString() ? `shop.html?${q}` : 'shop.html';
      history.replaceState(null, '', url);
    }
    initTilt();
  };

  chips.forEach((c) =>
    c.addEventListener('click', () => {
      if (c.dataset.filterCat !== undefined) {
        state.cat = state.cat === c.dataset.filterCat ? '' : c.dataset.filterCat;
        if (state.cat) state.tag = '';
      } else if (c.dataset.filterTag !== undefined) {
        state.tag = state.tag === c.dataset.filterTag ? '' : c.dataset.filterTag;
        if (state.tag) state.cat = '';
      }
      apply(true);
    })
  );
  sortSel?.addEventListener('change', () => {
    state.sort = sortSel.value;
    apply(true);
  });
  qs<HTMLButtonElement>('[data-clear-filter]')?.addEventListener('click', () => {
    state.cat = '';
    state.tag = '';
    state.sort = '';
    apply(true);
  });

  apply(false);
}

/* ---------- mobile sticky bar ---------- */
function initMobileBar(): void {
  const bar = qs<HTMLElement>('[data-mobile-bar]');
  const cta = qs<HTMLElement>('.p-cta');
  if (!bar || !cta) return;
  const io = new IntersectionObserver(([entry]) => {
    if (!entry) return;
    bar.classList.toggle('is-on', !entry.isIntersecting && entry.boundingClientRect.top < 0);
  });
  io.observe(cta);
}

/* ---------- forms (honest mailto) ---------- */
function initForms(): void {
  const nl = qs<HTMLFormElement>('[data-newsletter]');
  nl?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = nl.querySelector<HTMLInputElement>('input[type="email"]');
    const msg = qs<HTMLElement>('[data-nl-msg]');
    const value = input?.value.trim() ?? '';
    if (!input || !input.checkValidity() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      if (msg) {
        msg.textContent = 'ایمیل معتبر نیست؛ مثل name@example.com بنویس.';
        msg.className = 'form-msg is-err';
      }
      input?.focus();
      return;
    }
    const href = `mailto:${site.contact.email}?subject=${encodeURIComponent('عضویت خبرنامهٔ آرا')}&body=${encodeURIComponent(`ایمیل من برای خبرنامه ثبت شود: ${value}`)}`;
    location.href = href;
    if (msg) {
      msg.textContent = 'ایمیل‌باز باز شد؛ پیام آماده را بفرست. چیزی در سایت ذخیره نمی‌شود.';
      msg.className = 'form-msg is-ok';
    }
  });

  const cf = qs<HTMLFormElement>('[data-contact-form]');
  cf?.addEventListener('submit', (e) => {
    e.preventDefault();
    const get = (n: string) => cf.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${n}"]`);
    const fields = {
      name: get('name'),
      contact: get('contact'),
      topic: get('topic'),
      message: get('message'),
    };
    const bad: (keyof typeof fields)[] = [];
    const valid = {
      name: (fields.name?.value.trim().length ?? 0) >= 2,
      contact: (fields.contact?.value.trim().length ?? 0) >= 7,
      topic: Boolean(fields.topic?.value),
      message: (fields.message?.value.trim().length ?? 0) >= 10,
    };
    (Object.keys(valid) as (keyof typeof valid)[]).forEach((k) => {
      const err = qs<HTMLElement>(`[data-err-for="${k}"]`, cf);
      if (err) err.hidden = valid[k];
      if (!valid[k]) bad.push(k);
    });
    const msg = qs<HTMLElement>('[data-contact-msg]', cf);
    if (bad.length) {
      if (msg) {
        msg.textContent = 'فرم کامل نشده؛ موارد قرمز را درست کن.';
        msg.className = 'form-msg is-err';
      }
      (fields[bad[0]] as HTMLElement | null)?.focus();
      return;
    }
    const body = [
      `نام: ${fields.name?.value}`,
      `راه تماس: ${fields.contact?.value}`,
      `موضوع: ${fields.topic?.value}`,
      '',
      fields.message?.value,
    ].join('\n');
    const href = `mailto:${site.contact.email}?subject=${encodeURIComponent(`پیام از سایت آرا — ${fields.topic?.value || ''}`)}&body=${encodeURIComponent(body)}`;
    location.href = href;
    if (msg) {
      msg.textContent = 'ایمیل‌باز باز شد؛ پیام آماده را بفرست. چیزی در سایت ذخیره نمی‌شود.';
      msg.className = 'form-msg is-ok';
    }
  });
}

/* ---------- boot ---------- */
export function initEnhancements(): void {
  initAnnouncement();
  initHeader();
  initReveals();
  initParallax();
  initTilt();
  initCountdown();
  initMotionToggle();
  initAddButtons();
  initProductPage();
  initShop();
  initMobileBar();
  initForms();
}
