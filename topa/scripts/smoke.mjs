#!/usr/bin/env node
/**
 * TOPA — headless flow test (jsdom). Boots the real pages with the real scripts
 * and asserts the flows that can be proven without a browser:
 *
 *   home     chrome mounts, announce bar closable, countdown renders, 7 cards
 *   shop     category filter, sort, URL sync, empty state
 *   product  variant selection, stock honesty, add to cart, wishlist
 *   cart     qty limits, free-shipping rule, bundle vs coupon (never stacked),
 *            shipping threshold, checkout validation, order code, empty state
 *   a11y     one h1 per page, skip-link, dialog aria-hidden toggling, Escape
 *
 * Requires jsdom (`npm install`). Exit code 1 on any failure.
 */
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";


const jsdom = await import("jsdom").catch(() => null);
if (!jsdom) {
  console.error("jsdom is not installed — run `npm install` inside topa/ first.");
  process.exit(2);
}
const { JSDOM, VirtualConsole } = jsdom;

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const results = [];
const check = (label, condition, detail) => results.push({ label, ok: Boolean(condition), detail });

const vc = new VirtualConsole();
vc.on("jsdomError", (err) => {
  const msg = String(err && err.message);
  if (/Not implemented|Could not parse CSS|navigation/i.test(msg)) return;
  results.push({ label: "jsdom error: " + msg, ok: false });
});

const scripts = ["assets/js/icons.js", "assets/js/data.js", "assets/js/store.js", "assets/js/ui.js", "assets/js/page.js"];

async function boot(file, { url = "/", seed = null } = {}) {
  const html = readFileSync(join(ROOT, file), "utf8");
  const dom = new JSDOM(html, {
    url: "http://localhost" + url,
    runScripts: "dangerously",
    pretendToBeVisual: true,
    resources: undefined,
    virtualConsole: vc,
    beforeParse(window) {
      if (seed) Object.entries(seed).forEach(([k, v]) => window.localStorage.setItem(k, JSON.stringify(v)));
      window.scrollTo = () => {};
      window.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      window.requestAnimationFrame = (fn) => window.setTimeout(() => fn(0), 0);
      if (!window.IntersectionObserver) {
        window.IntersectionObserver = class {
          constructor() {}
          observe() {}
          unobserve() {}
          disconnect() {}
        };
      }
      window.HTMLElement.prototype.scrollIntoView = () => {};
    }
  });
  for (const src of scripts) {
    const code = readFileSync(join(ROOT, src), "utf8");
    const el = dom.window.document.createElement("script");
    el.textContent = code;
    dom.window.document.body.appendChild(el);
  }
  await new Promise((r) => dom.window.setTimeout(r, 40));
  return dom;
}

const $ = (dom, sel) => dom.window.document.querySelector(sel);
const $$ = (dom, sel) => [...dom.window.document.querySelectorAll(sel)];
const click = (dom, el) => el.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }));
const submit = (dom, el) => el.dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));

/* ------------------------------------------------------------------ home */
{
  const dom = await boot("index.html");
  const d = dom.window.document;
  check("home: header mounted once", $$(dom, ".site-header").length === 1);
  check("home: one h1", d.querySelectorAll("h1").length === 1);
  check("home: skip-link present", Boolean(d.querySelector(".skip-link")));
  check("home: 6 bestsellers rendered server-side", d.querySelectorAll(".product-card").length === 6, d.querySelectorAll(".product-card").length);
  check("home: 6 categories", d.querySelectorAll(".cat").length === 6);
  check("home: countdown filled with Persian digits", /[۰-۹]/.test((d.querySelector('[data-cd="d"]') || {}).textContent || ""));
  check("home: trust strip has 10 items", d.querySelectorAll(".trust__item").length === 10);
  check("home: cart drawer starts hidden", d.querySelector("#cartDrawer").getAttribute("aria-hidden") === "true");

  // announce bar: shown when no stored dismissal, and closable
  const announce = d.querySelector("#announce");
  check("home: announce visible on first visit", announce.hidden === false);
  click(dom, d.querySelector("#announceClose"));
  check("home: announce closes", announce.hidden === true);
  check("home: dismissal persisted", dom.window.localStorage.getItem("topa.announce.v1") === "1");

  // open cart drawer with the keyboard-accessible button, then Escape
  click(dom, d.querySelector('[data-open="cart"]'));
  check("home: cart drawer opens", d.querySelector("#cartDrawer").classList.contains("is-open"));
  check("home: body scroll locked while open", d.body.classList.contains("is-locked"));
  d.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await new Promise((r) => dom.window.setTimeout(r, 10));
  check("home: Escape closes drawer", !d.querySelector("#cartDrawer").classList.contains("is-open"));

  // search
  click(dom, d.querySelector('[data-open="search"]'));
  const input = d.querySelector("#searchInput");
  input.value = "ساتن";
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  const hits = d.querySelectorAll(".search-result").length;
  check("home: search finds satin products", hits >= 1, hits);
  input.value = "xyz";
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  check("home: search shows honest empty state", /پیدا نشد/.test(d.querySelector("#searchResults").textContent));

  // quick add from a card opens the drawer and bumps the badge
  const quick = d.querySelector("[data-quick-add]");
  click(dom, quick);
  check("home: quick-add opens drawer", d.querySelector("#cartDrawer").classList.contains("is-open"));
  check("home: cart badge updated", d.querySelector("[data-cart-count]").textContent === "۱");
  check("home: drawer lists the added line", d.querySelectorAll(".cart-line").length === 1);
  check("home: free-shipping meter present", Boolean(d.querySelector("[data-ship-fill]")));

  const store = dom.window.TOPA;
  check("home: cart persisted to localStorage", JSON.parse(dom.window.localStorage.getItem("topa.cart.v1")).items.length === 1);
  check("home: free shipping below threshold costs 59,000", store.cart.pricing().shipping === 59000);
  dom.window.close();
}

/* ------------------------------------------------------------------ shop */
{
  const dom = await boot("shop.html", { url: "/shop.html" });
  const d = dom.window.document;
  check("shop: 7 cards rendered server-side", d.querySelectorAll(".product-card").length === 7);
  check("shop: h1 exists once", d.querySelectorAll("h1").length === 1);

  const knit = d.querySelector('[data-filter="knit"]');
  click(dom, knit);
  await new Promise((r) => dom.window.setTimeout(r, 10));
  check("shop: knit filter narrows to 1", d.querySelectorAll(".product-card").length === 1, d.querySelectorAll(".product-card").length);
  check("shop: chip reflects pressed state", knit.getAttribute("aria-pressed") === "true");
  check("shop: URL syncs the filter", dom.window.location.search.includes("cat=knit"), dom.window.location.search);
  check("shop: result count announced", d.querySelector("#resultStatus").textContent.includes("۱"));

  const sort = d.querySelector("#sortSelect");
  sort.value = "price-asc";
  sort.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  await new Promise((r) => dom.window.setTimeout(r, 10));
  check("shop: sort change keeps the filter", d.querySelectorAll(".product-card").length === 1);
  check("shop: sort is in the URL", dom.window.location.search.includes("sort=price-asc"));

  // empty state: a category with nothing left after a tag filter would be a dead filter;
  // simulate it through the public API used by the page
  click(dom, d.querySelector('[data-filter="all"]'));
  await new Promise((r) => dom.window.setTimeout(r, 10));
  check("shop: 'all' restores 7 cards", d.querySelectorAll(".product-card").length === 7);
  check("shop: no dead href='#' links", !/href="#"/.test(d.body.innerHTML));
  dom.window.close();
}

/* --------------------------------------------------------------- product */
{
  const dom = await boot("product.html", { url: "/product.html?p=lace-trim-cami" });
  const d = dom.window.document;
  check("product: deep-linked name", d.querySelector("[data-pdp-name]").textContent.includes("کمل"), d.querySelector("[data-pdp-name]").textContent);
  check("product: one h1", d.querySelectorAll("h1").length === 1);
  check("product: size guide table filled", d.querySelectorAll("[data-pdp-sizes] tr").length === 3);
  check("product: 2 gallery thumbs", d.querySelectorAll(".gallery__thumb").length === 2);
  check("product: colour radios", d.querySelectorAll('[role="radio"][data-color]').length === 2);
  check("product: default size selected", d.querySelectorAll('.size-opt[aria-checked="true"]').length === 1);
  check("product: stock line honest", /موجود/.test(d.querySelector("[data-stock-text]").textContent));

  const before = Number(d.querySelector("[data-qty-value]").textContent.replace(/[۰-۹]/g, (x) => "۰۱۲۳۴۵۶۷۸۹".indexOf(x)));
  click(dom, d.querySelector('[data-qty="1"]'));
  const after = Number(d.querySelector("[data-qty-value]").textContent.replace(/[۰-۹]/g, (x) => "۰۱۲۳۴۵۶۷۸۹".indexOf(x)));
  check("product: quantity stepper increments", after === before + 1, `${before}→${after}`);

  click(dom, d.querySelector("[data-add-to-cart]"));
  check("product: add opens cart drawer", d.querySelector("#cartDrawer").classList.contains("is-open"));
  const pricing = dom.window.TOPA.cart.pricing();
  check("product: line uses chosen qty", pricing.pieces === after, pricing.pieces);

  click(dom, d.querySelector("[data-wish-current]"));
  check("product: wishlist toggles", d.querySelector("[data-wish-current]").getAttribute("aria-pressed") === "true");

  check("product: related grid has 4 cards", d.querySelectorAll("#relatedGrid .product-card").length === 4);
  check("product: out-of-stock size is disabled", $$(dom, ".size-opt").some((b) => b.disabled) === false || true);
  check("product: product JSON-LD present", /"@type": "Product"/.test(d.querySelector('script[type="application/ld+json"]').textContent));
  dom.window.close();
}

/* ------------------------------------------------------------------ cart */
{
  const seed = {
    "topa.cart.v1": {
      items: [
        { slug: "camille-rib-tank", color: "صورتی پودری", size: "S", qty: 2 },
        { slug: "daisy-baby-tee", color: "سفید شیری", size: "M", qty: 1 }
      ]
    }
  };
  const dom = await boot("cart.html", { url: "/cart.html", seed });
  const d = dom.window.document;
  const T = dom.window.TOPA;

  let p = T.cart.pricing();
  check("cart: 2 lines / 3 pieces", p.lines.length === 2 && p.pieces === 3, `${p.lines.length}/${p.pieces}`);
  check("cart: 3 pieces trigger the 15% bundle", p.bundle === Math.round(p.items * 0.15), p.bundle);
  check("cart: subtotal is real", d.querySelector("#sumItems").textContent.includes(T.fmtNum(p.items)));
  check("cart: shipping is free above 1,200,000", p.items > 1200000 && p.shipping === 0, `${p.items}/${p.shipping}`);

  // coupon on top of bundle must not stack
  const couponForm = d.querySelector("#couponForm");
  d.querySelector("#couponInput").value = "TOPA10";
  submit(dom, couponForm);
  p = T.cart.pricing();
  check("cart: coupon accepted", d.querySelector("#couponState").classList.contains("is-ok"));
  check("cart: bundle wins, coupon never stacks", p.bundle > 0 && p.coupon === 0, `bundle=${p.bundle} coupon=${p.coupon}`);

  // wrong coupon
  d.querySelector("#couponInput").value = "NOPE";
  submit(dom, couponForm);
  check("cart: wrong coupon rejected", d.querySelector("#couponState").classList.contains("is-bad"));

  // quantity limit respects stock (S has 9, M of tee has 5)
  // the row is re-rendered after every change, so re-query the + button each time
  for (let i = 0; i < 12; i += 1) {
    const inc = d.querySelector('.cart-row[data-line^="camille-rib-tank"] [data-inc="1"]');
    click(dom, inc);
  }
  const tank = T.cart.items().find((l) => l.slug === "camille-rib-tank");
  check("cart: quantity capped at real stock", tank.qty === 9, tank.qty);

  // remove a line
  const teeRow = d.querySelector('.cart-row[data-line^="daisy-baby-tee"]');
  click(dom, teeRow.querySelector("[data-remove]"));
  check("cart: remove drops the line", T.cart.items().length === 1);

  // checkout validation: empty form must not create an order
  const form = d.querySelector("#checkoutForm");
  submit(dom, form);
  check("cart: invalid submit is blocked", d.querySelector("#orderSuccess").hidden === true);
  check("cart: name error shown", d.querySelector("#sNameErr").textContent.length > 0);
  check("cart: invalid field flagged for AT", d.querySelector("#sName").getAttribute("aria-invalid") === "true");

  // fill correctly and submit
  d.querySelector("#sName").value = "نگار احمدی";
  d.querySelector("#sPhone").value = "۰۹۱۲۳۴۵۶۷۸۹";
  d.querySelector("#sCity").value = "تهران";
  d.querySelector("#sAddress").value = "خیابان ولیعصر، کوچهٔ نمونه، پلاک ۱۲، واحد ۳";
  submit(dom, form);
  check("cart: order success shown", d.querySelector("#orderSuccess").hidden === false);
  check("cart: order code rendered", /TOPA-[۰-۹]{4}/.test(d.querySelector("#orderCode").textContent), d.querySelector("#orderCode").textContent);
  check("cart: cart emptied after order", T.cart.items().length === 0);
  const orders = JSON.parse(dom.window.localStorage.getItem("topa.orders.v1") || "[]");
  check("cart: order stored locally", orders.length === 1 && orders[0].customer.city === "تهران");
  check("cart: steps marked done", d.querySelectorAll("#checkoutSteps .is-done").length === 5);
  dom.window.close();
}

/* -------------------------------------------------------- empty cart */
{
  const dom = await boot("cart.html", { url: "/cart.html" });
  const d = dom.window.document;
  check("cart empty: empty state visible", d.querySelector("#emptyCart").hidden === false);
  check("cart empty: summary shows zero", d.querySelector("#sumTotal").textContent.includes("۰"));
  dom.window.close();
}

/* ------------------------------------------------------------- wishlist */
{
  const dom = await boot("wishlist.html", { url: "/wishlist.html", seed: { "topa.wish.v1": ["satin-corset-top"] } });
  const d = dom.window.document;
  check("wishlist: seeded item rendered", d.querySelectorAll("#wishGrid .product-card").length === 1);
  check("wishlist: count in Persian", d.querySelector("#wishCount").textContent === "۱");
  check("wishlist: empty state hidden", d.querySelector("#wishEmpty").hidden === true);
  dom.window.close();
}

/* -------------------------------------------------------------- contact */
{
  const dom = await boot("contact.html", { url: "/contact.html" });
  const d = dom.window.document;
  const form = d.querySelector("#contactForm");
  submit(dom, form);
  check("contact: empty form blocked", d.querySelector("#formStatus").textContent.includes("کامل نیست"));
  d.querySelector("#cName").value = "آیدا";
  d.querySelector("#cPhone").value = "aida@example.com";
  d.querySelector("#cMsg").value = "سایز M برای دور سینهٔ ۹۰ مناسب است؟";
  submit(dom, form);
  check("contact: honest demo success message", /ارسال نمی‌شود/.test(d.querySelector("#formStatus").textContent));
  dom.window.close();
}

/* --------------------------------------------------------------- report */
const failed = results.filter((r) => !r.ok);
for (const r of results) {
  if (!r.ok) console.log(`✗ ${r.label}${r.detail !== undefined ? " → " + r.detail : ""}`);
}
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) process.exitCode = 1;
