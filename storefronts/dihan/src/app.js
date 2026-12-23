import {channels, contact, fa, products, rules, shippingFor, toman} from './site.mjs';
import {icon} from './icons.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = new Map(products.map((p) => [p.id, p]));
const store = {get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }};
const img = (p, f = 0, size = '') => `assets/img/${p.slug}-${f}${size}.webp`;
function h(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'html') n.innerHTML = v; else if (v === true) n.setAttribute(k, ''); else if (v !== false && v != null) n.setAttribute(k, v); }
  n.append(...kids.flat().filter((x) => x != null)); return n;
}
let toastT; const toast = (t) => { const n = $('#toast'); n.textContent = t; n.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove('on'), 2600); };

/* ── motion preference: OS setting, data saver, or the footer switch ── */
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reduce.matches || store.get('dihan.still', false);
const lite = () => still() || navigator.connection?.saveData === true;
if (still()) document.documentElement.classList.add('motion-off');
const motionBtn = $('#motion');
if (motionBtn) { motionBtn.textContent = store.get('dihan.still', false) ? 'روشن کردن حرکت‌ها' : 'توقف حرکت‌ها'; motionBtn.hidden = reduce.matches; motionBtn.onclick = () => { store.set('dihan.still', !store.get('dihan.still', false)); location.reload(); }; }

/* ── the 3D bundle arrives once, and only when something asks for it ── */
const sceneSrc = document.currentScript?.dataset.scene;
let scenePromise;
// Software WebGL draws a frame or two a second and locks the page, so it only runs when the visitor asks for it.
const gl = (o) => { const x = document.createElement('canvas').getContext('webgl2', o); if (!x) return false; const i = x.getExtension('WEBGL_debug_renderer_info'), n = i ? x.getParameter(i.UNMASKED_RENDERER_WEBGL) : ''; x.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|softpipe|basic render/i.test(n); };
function scene(force) {
  if (force) { window.DIHAN_PATIENT = true; scenePromise = undefined; }
  return scenePromise ??= new Promise((ok, no) => {
    if (!window.DIHAN_PATIENT && !gl({failIfMajorPerformanceCaveat: true})) return no(new Error('no hardware WebGL2'));
    if (window.DihanScene) return ok(window.DihanScene);
    const s = h('script', {src: new URL(sceneSrc, document.baseURI).href}); s.onload = () => (window.DihanScene ? ok(window.DihanScene) : no(new Error('scene missing'))); s.onerror = () => no(new Error('scene blocked')); document.head.append(s);
  });
}
const near = (node, margin, fn) => { const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); fn(); } }, {rootMargin: margin}); o.observe(node); };
const quiet = (e) => console.info('3D off:', e.message);

/* ── cart ── */
const KEY = 'dihan.cart.v1';
let cart = (() => {
  const raw = store.get(KEY, []), m = new Map();
  if (Array.isArray(raw)) for (const l of raw) { const p = byId.get(l?.id); if (!p || !p.finishes[l.f]) continue; const k = `${l.id}:${l.f}`; m.set(k, {id: l.id, f: l.f, q: Math.min(rules.maxPerLine, (m.get(k)?.q || 0) + Math.max(1, parseInt(l.q, 10) || 1))}); }
  return [...m.values()];
})();
const sum = () => cart.reduce((a, l) => a + byId.get(l.id).price * l.q, 0);
function totals() { const s = sum(), sh = shippingFor(s); return h('dl', {class: 'totals'}, [['جمع آثار', toman(s)], ['ارسال', sh ? toman(sh) : 'رایگان'], ['مبلغ نهایی', toman(s + sh)]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))); }
function add(id, f = 0) {
  const l = cart.find((x) => x.id === id && x.f === f); if (l?.q >= rules.maxPerLine) return toast(`بیشتر از ${fa(rules.maxPerLine)} عدد از این پرداخت در سبد جا نمی‌گیرد.`);
  l ? l.q++ : cart.push({id, f, q: 1}); paint(); toast(`${byId.get(id).name} به سبد اضافه شد`);
}
function change(l, d, what) {
  l.q = Math.max(0, Math.min(rules.maxPerLine, l.q + d)); if (!l.q) cart = cart.filter((x) => x !== l); paint();
  const d1 = $('#cart'); if (d1.open) ($(`[data-l="${l.id}${l.f}"] [data-c="${what}"]:not(:disabled)`, d1) || $(`[data-l="${l.id}${l.f}"] button:not(:disabled)`, d1) || $('#cart-list button', d1) || $('[data-close]', d1)).focus();
}
function line(l) {
  const p = byId.get(l.id), b = (c, t, d, off) => h('button', {type: 'button', 'data-c': c, 'aria-label': t, disabled: off, html: icon(c, 16), onclick: () => change(l, d, c)});
  return h('li', {'data-l': l.id + l.f}, h('img', {src: img(p, l.f, '-480'), alt: '', width: 72, height: 72}), h('div', {}, h('a', {href: `piece-${p.slug}.html`}, p.name), h('small', {}, p.finishes[l.f].n), h('div', {class: 'qty', role: 'group', 'aria-label': `تعداد ${p.name}`}, b('plus', 'یکی بیشتر', 1, l.q >= rules.maxPerLine), h('output', {}, fa(l.q)), b('minus', 'یکی کمتر', -1))), h('div', {class: 'end'}, h('b', {}, toman(p.price * l.q)), h('button', {type: 'button', class: 'linkish', 'data-c': 'rm', 'aria-label': `حذف ${p.name}`, onclick: () => change(l, -99, 'rm')}, 'حذف')));
}
function paint() {
  store.set(KEY, cart);
  const n = cart.reduce((a, l) => a + l.q, 0), c = $('#cart-count'); c.textContent = fa(n); c.hidden = !n; $('#open-cart').setAttribute('aria-label', n ? `سبد خرید، ${fa(n)} کالا` : 'سبد خرید، خالی');
  $('#cart-list').replaceChildren(...cart.map(line));
  const s = sum(), left = rules.freeShippingFrom - s, foot = $('#cart-foot');
  if (!n) foot.replaceChildren(h('p', {class: 'empty'}, 'سبد خالی است.'), h('a', {class: 'btn', href: 'shop.html'}, 'دیدن آثار'));
  else foot.replaceChildren(h('div', {class: 'free'}, h('p', {}, left > 0 ? `${toman(left)} دیگر تا ارسال رایگان` : 'ارسال این سبد رایگان است'), h('i', {style: `--p:${Math.min(1, s / rules.freeShippingFrom)}`})), totals(), h('a', {class: 'btn', href: 'order.html'}, 'ادامهٔ سفارش'));
  orderSum();
}
addEventListener('storage', (e) => { if (e.key === KEY) { cart = store.get(KEY, []).filter((l) => byId.get(l?.id)?.finishes[l.f]); paint(); } });

/* ── shell ── */
$('#open-cart').onclick = () => $('#cart').showModal();
$$('dialog').forEach((d) => { let down = false; d.addEventListener('pointerdown', (e) => { down = e.target === d; }); d.addEventListener('click', (e) => { if ((down && e.target === d) || e.target.closest('[data-close]')) d.close(); }); });
const menu = $('#open-menu'), setMenu = (on) => { menu.setAttribute('aria-expanded', on); document.documentElement.classList.toggle('menu-on', on); };
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
$('#nav').addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); } });
matchMedia('(min-width:861px)').addEventListener('change', () => setMenu(false));
const ann = $('#announce'); if (store.get('dihan.announce', 0) === rules.freeShippingFrom) ann.remove(); else $('button', ann).onclick = () => { store.set('dihan.announce', rules.freeShippingFrom); ann.remove(); };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-add]'); if (b) add(b.dataset.add); });

/* ── hero ── */
const heroStage = $('#hero-stage');
if (heroStage && !lite()) {
  const go = () => scene().then((S) => S.hero($('canvas', heroStage), {tint: heroStage.dataset.tint, onShow: () => heroStage.classList.add('live'), onLost: () => heroStage.classList.remove('live')})).catch(quiet);
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(go, {timeout: 1500}) : setTimeout(go, 300));
  document.readyState === 'complete' ? idle() : addEventListener('load', idle, {once: true});
}

/* ── the wall of niches ── */
const wall = $('#wall');
if (wall && !lite()) near(wall, '500px', () => scene().then(async (S) => {
  const links = $$('ul a', wall), items = links.map((a) => a.parentElement), panel = $('#panel'); let sel = -1, api, from;
  const list = products.map((p) => ({type: p.type, tint: p.finishes[0].c, back: p.back}));
  const chosen = products.map(() => 0);
  api = await S.wall($('canvas', wall), {
    items: list, onShow: () => wall.classList.add('live'), onLost: () => { wall.classList.remove('live'); close(); items.forEach((n) => n.removeAttribute('style')); },
    onFrame: (r) => { if (wall.classList.contains('live')) r.forEach((b, i) => { items[i].style.cssText = `transform:translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px);width:${b.w.toFixed(1)}px;height:${b.h.toFixed(1)}px`; }); }
  });
  function close() { if (sel < 0) return; sel = -1; panel.hidden = true; wall.classList.remove('zoom'); api?.select(-1); from?.focus({preventScroll: true}); }
  function open(i) {
    sel = (i + products.length) % products.length; const p = products[sel]; wall.classList.add('zoom'); api.select(sel); panel.hidden = false;
    const name = h('b', {}, p.finishes[chosen[sel]].n);
    panel.replaceChildren(
      h('div', {class: 'panel-top'}, h('button', {type: 'button', class: 'icon-btn', 'aria-label': 'اثر قبلی', html: icon('prev'), onclick: () => open(sel - 1)}), h('button', {type: 'button', class: 'icon-btn', 'aria-label': 'اثر بعدی', html: icon('next'), onclick: () => open(sel + 1)}), h('button', {type: 'button', class: 'linkish', onclick: close}, 'برگشت به طاقچه')),
      h('h3', {tabindex: -1}, p.name), h('p', {}, `${p.origin}، ${p.dims}`), h('p', {class: 'price'}, toman(p.price)),
      h('fieldset', {class: 'finish'}, h('legend', {}, 'پرداخت: ', name), p.finishes.map((f, k) => h('label', {}, h('input', {type: 'radio', name: 'wf', checked: k === chosen[sel], onchange: () => { chosen[sel] = k; name.textContent = f.n; api.tint(sel, f.c); }}), h('i', {style: `--c:${f.s || f.c}`}), h('span', {class: 'sr'}, f.n)))),
      h('button', {type: 'button', class: 'btn', onclick: () => add(p.id, chosen[sel])}, 'افزودن به سبد'), h('a', {class: 'more', href: `piece-${p.slug}.html`}, 'صفحهٔ کامل این اثر'));
    $('h3', panel).focus({preventScroll: true});
    const b = wall.getBoundingClientRect(); if (Math.abs(b.top - 66) > 8) scrollTo({top: scrollY + b.top - (innerWidth < 861 ? 62 : 68), behavior: 'smooth'});
  }
  links.forEach((a, i) => {
    a.addEventListener('click', (e) => { if (!wall.classList.contains('live') || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); from = a; open(i); });
    for (const [n, x] of [['pointerenter', i], ['focus', i], ['pointerleave', -1], ['blur', -1]]) a.addEventListener(n, () => api?.hover(x));
  });
  wall.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}).catch(quiet));

/* ── clay → vase ── */
const craft = $('#craft');
if (craft && !lite()) near(craft, '900px', () => scene().then(async (S) => {
  const steps = $$('ol li', craft), bar = $('.craft-bar i', craft), stage = $('.craft-stage', craft); let api, cur = -1;
  const EDGE = [0, .23, .49, .73];
  const tick = () => { const r = craft.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))); api?.progress(p); bar.style.transform = `scaleX(${p})`; const i = EDGE.findLastIndex((e) => p >= e); if (i !== cur) { cur = i; steps.forEach((s, k) => s.classList.toggle('on', k === i)); } };
  api = await S.craft($('canvas', stage), {tint: craft.dataset.tint, onShow: () => stage.classList.add('live'), onLost: () => stage.classList.remove('live')});
  craft.classList.add('live'); tick(); addEventListener('scroll', tick, {passive: true}); addEventListener('resize', tick);
}).catch(quiet));

/* ── certificate leans towards the pointer ── */
const cert = $('#cert');
if (cert && !still() && matchMedia('(pointer:fine)').matches) {
  const w = cert.parentElement; w.addEventListener('pointermove', (e) => { const b = w.getBoundingClientRect(); cert.style.transform = `rotateX(${(.5 - (e.clientY - b.top) / b.height) * 9}deg) rotateY(${((e.clientX - b.left) / b.width - .5) * 12}deg)`; }); w.addEventListener('pointerleave', () => { cert.style.transform = ''; });
}

/* ── shop ── */
const grid = $('#grid');
if (grid) {
  const cards = $$('.card', grid), q = new URLSearchParams(location.search), chips = $$('[data-cat]', $('.chips')), sort = $('#sort');
  let cat = chips.some((c) => c.dataset.cat === q.get('cat')) ? q.get('cat') : 'all'; if (['price-asc', 'price-desc'].includes(q.get('sort'))) sort.value = q.get('sort');
  const run = (push) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', c.dataset.cat === cat));
    const dir = {'price-asc': 1, 'price-desc': -1}[sort.value], n = cards.filter((c) => cat === 'all' || c.dataset.cat === cat).sort((a, b) => (dir ? dir * (a.dataset.price - b.dataset.price) : a.dataset.order - b.dataset.order));
    grid.replaceChildren(...n); $('#count').textContent = `${fa(n.length)} اثر نمایش داده شد`;
    if (push) { const u = new URLSearchParams(); if (cat !== 'all') u.set('cat', cat); if (sort.value) u.set('sort', sort.value); try { history.replaceState(null, '', location.pathname + (u.size ? `?${u}` : '')); } catch { /* file:// */ } }
  };
  chips.forEach((c) => { c.onclick = () => { cat = c.dataset.cat; run(true); }; }); sort.onchange = () => run(true); run();
}

/* ── product page ── */
const wanted = new URLSearchParams(location.search).get('p');
if (/product(\.html)?$/.test(location.pathname) && wanted) { const p = products.find((x) => x.slug === wanted || x.id === wanted); if (p) location.replace(`piece-${p.slug}.html`); }
const pdp = $('[data-piece]');
if (pdp) {
  const p = byId.get(pdp.dataset.piece), stage = $('#stage'), pic = $('#still'), canvas = $('canvas', stage), over = $('#over'), bar = $('#bar'), start = $('#start3d'); let f = 0, api;
  const buy = () => add(p.id, f); $('#buy').onclick = buy; $('#buybar button').onclick = buy;
  $$('input[name=finish]', pdp).forEach((r) => { if (r.checked) f = +r.value; r.addEventListener('change', () => { f = +r.value; const x = p.finishes[f]; $('#finish-name').textContent = x.n; pic.src = img(p, f); pic.alt = `${p.name}، ${x.n}`; api?.tint(x.c); }); });
  if (f) { pic.src = img(p, f); $('#finish-name').textContent = p.finishes[f].n; }
  new IntersectionObserver(([e]) => $('#buybar').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#buy'));
  const load = async (animate, force) => {
    start.hidden = true; stage.classList.add('loading');
    try {
      const S = await scene(force); canvas.hidden = false;
      const dots = p.spots.map((s, i) => h('button', {type: 'button', class: 'dot', 'aria-expanded': 'false', 'aria-label': s.t, onclick: () => pick(i)}, fa(i + 1)));
      const tip = h('div', {class: 'tip', role: 'status'}), dw = h('span', {class: 'dim', hidden: true}, `${p.size.w} سانتی‌متر`), dh = h('span', {class: 'dim', hidden: true}, p.size.h ? `${p.size.h} سانتی‌متر` : ''); let act = -1;
      const pick = (i) => { act = act === i ? -1 : i; dots.forEach((d, k) => d.setAttribute('aria-expanded', k === act)); tip.classList.toggle('on', act >= 0); if (act >= 0) { tip.replaceChildren(h('b', {}, p.spots[act].t), p.spots[act].d); press('dims', false); api.dims(false); api.face(act); press('spin', false); } };
      const press = (k, on) => $(`[data-do=${k}]`, bar)?.setAttribute('aria-pressed', on);
      const put = (n, q) => { n.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-50%)`; };
      api = await S.viewer(canvas, {type: p.type, tint: p.finishes[f].c, spots: p.spots, animate,
        onShow: () => { stage.classList.add('live'); stage.classList.remove('loading'); bar.hidden = false; }, onLost: () => { stage.classList.remove('live'); bar.hidden = true; over.replaceChildren(); canvas.hidden = true; },
        onFrame: (r) => { r.spots.forEach((s, i) => { put(dots[i], s); dots[i].classList.toggle('back', !s.front || !!r.dims); dots[i].tabIndex = s.front && !r.dims ? 0 : -1; }); dw.hidden = !r.dims; dh.hidden = !r.dims?.h; if (r.dims) { put(dw, r.dims.w); if (r.dims.h) put(dh, r.dims.h); } }});
      over.replaceChildren(...dots, dw, dh, tip); if (!animate) { press('spin', false); }
      bar.onclick = (e) => { const b = e.target.closest('[data-do]'); if (!b) return; const k = b.dataset.do, on = b.getAttribute('aria-pressed') !== 'true';
        if (k === 'spin') { api.spin(on); press(k, on); } if (k === 'dims') { if (act >= 0) pick(act); api.dims(on); press(k, on); } if (k === 'open') { if (on && p.spots[act]?.lid) pick(act); api.open(on); press(k, on); $('span', b).textContent = on ? 'بستن در' : 'باز کردن در'; }
        if (k === 'in') api.zoom(1.25); if (k === 'out') api.zoom(.8); if (k === 'reset') { if (act >= 0) pick(act); press('dims', false); api.dims(false); api.reset(); } };
    } catch (e) { quiet(e); stage.classList.remove('loading'); canvas.hidden = true; if (!force) offer(); }
  };
  const offer = () => { start.hidden = false; start.onclick = () => load(false, true); };
  if (lite()) { start.hidden = false; start.onclick = () => load(!still(), still()); } else (document.readyState === 'complete' ? load(true) : addEventListener('load', () => load(true), {once: true}));
}

/* ── forms: text is composed here and leaves only when the visitor sends it ── */
const latin = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
function check(form, rulesOf) {
  let first; for (const [id, test] of Object.entries(rulesOf)) { const n = $(`#${id}`, form), m = test(n.value.trim()); $(`#e-${id}`, form).textContent = m || ''; n.setAttribute('aria-invalid', !!m); if (m) first ??= n; }
  first?.focus(); return !first;
}
function result(title, text) {
  const enc = encodeURIComponent(text), out = $('#out'), send = [
    contact.whatsapp && ['ارسال با واتساپ', `https://wa.me/${contact.whatsapp}?text=${enc}`], contact.telegram && ['باز کردن تلگرام', `https://t.me/${contact.telegram}`],
    contact.phone && ['ارسال با پیامک', `sms:${contact.phone}?&body=${enc}`], contact.email && ['ارسال با ایمیل', `mailto:${contact.email}?subject=${encodeURIComponent(title)}&body=${enc}`]].filter(Boolean);
  const copy = async () => { try { await navigator.clipboard.writeText(text); toast('متن کپی شد'); } catch { const r = document.createRange(); r.selectNodeContents($('pre', out)); getSelection().removeAllRanges(); getSelection().addRange(r); toast('متن انتخاب شد؛ آن را کپی کنید'); } };
  out.replaceChildren(h('h2', {}, title), h('p', {}, channels() ? 'هنوز چیزی فرستاده نشده است. یکی از راه‌ها را انتخاب کنید.' : 'این نسخه پیش‌نمایش است؛ این متن به جایی فرستاده نشده و سفارشی ثبت نشده است.'), h('pre', {}, text), h('div', {class: 'cta'}, send.map(([t, u], i) => h('a', {class: i ? 'btn ghost' : 'btn', href: u}, t)), h('button', {type: 'button', class: send.length ? 'btn ghost' : 'btn', onclick: copy}, 'کپی متن')));
  out.hidden = false; out.focus({preventScroll: true}); out.scrollIntoView({behavior: still() ? 'auto' : 'smooth', block: 'center'});
}
function orderSum() {
  const box = $('#order-sum'); if (!box) return; const form = $('#order');
  form.hidden = !cart.length; if (!cart.length) $('#out').hidden = true;
  box.replaceChildren(...(cart.length ? [h('ul', {}, cart.map((l) => { const p = byId.get(l.id); return h('li', {}, h('img', {src: img(p, l.f, '-480'), alt: '', width: 64, height: 64}), h('span', {}, h('b', {}, p.name), h('small', {}, `${p.finishes[l.f].n}، ${fa(l.q)} عدد`)), h('b', {}, toman(p.price * l.q))); })), totals(), h('button', {type: 'button', class: 'linkish', onclick: () => $('#cart').showModal()}, 'ویرایش سبد')] : [h('p', {}, 'سبد خالی است.'), h('a', {class: 'btn', href: 'shop.html'}, 'دیدن آثار')]));
}
$('#order')?.addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target; if (!cart.length) return;
  if (!check(f, {'o-name': (v) => v.length < 3 && 'نام را کامل بنویسید.', 'o-phone': (v) => !/^09\d{9}$/.test(latin(v).replace(/[\s-]/g, '')) && 'شماره باید ۱۱ رقم باشد و با ۰۹ شروع شود.', 'o-city': (v) => v.length < 2 && 'نام شهر را بنویسید.', 'o-addr': (v) => v.length < 10 && 'نشانی را کامل‌تر بنویسید.'})) return;
  const s = sum(), sh = shippingFor(s), d = new FormData(f);
  result('خلاصهٔ سفارش', ['سفارش از دیهان', '', ...cart.map((l) => { const p = byId.get(l.id); return `${fa(l.q)} عدد ${p.name} (${p.finishes[l.f].n}): ${toman(p.price * l.q)}`; }), '', `ارسال: ${sh ? toman(sh) : 'رایگان'}`, `مبلغ نهایی: ${toman(s + sh)}`, '', `نام: ${d.get('name').trim()}`, `تلفن: ${latin(d.get('phone')).replace(/[\s-]/g, '')}`, `نشانی: ${d.get('city').trim()}، ${d.get('addr').trim()}`].join('\n'));
});
$('#msg')?.addEventListener('submit', (e) => { e.preventDefault(); const f = e.target; if (!check(f, {'m-name': (v) => v.length < 2 && 'نامتان را بنویسید.', 'm-text': (v) => v.length < 10 && 'پیام را کمی کامل‌تر بنویسید.'})) return; const d = new FormData(f); result('متن پیام', `${d.get('about')}\n\n${d.get('text').trim()}\n\n${d.get('name').trim()}`); });

paint();
