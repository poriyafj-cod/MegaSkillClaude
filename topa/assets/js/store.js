/* ==========================================================================
   TOPA — store: catalog helpers, persistent cart, wishlist, money formatting
   All state lives in localStorage. No network, no fabricated data: prices,
   stock and the free-shipping threshold come from data.js (catalog.json).
   ========================================================================== */
(function () {
  "use strict";

  var D = window.TOPA_CATALOG;
  var KEYS = { cart: "topa.cart.v1", wish: "topa.wish.v1", orders: "topa.orders.v1", coupon: "topa.coupon.v1", hidden: "topa.announce.v1" };
  var FA = "۰۱۲۳۴۵۶۷۸۹";

  var toFa = function (value) {
    return String(value == null ? "" : value).replace(/[0-9]/g, function (d) {
      return FA[Number(d)];
    });
  };

  var fmtNum = function (n) {
    return toFa(new Intl.NumberFormat("en-US").format(Math.round(Number(n) || 0)));
  };

  var money = function (n) {
    return fmtNum(n) + " تومان";
  };

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  var read = function (key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  };

  var write = function (key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage blocked: the session still works, it just will not persist */
    }
  };

  var products = (D && D.products) || [];
  var categories = (D && D.categories) || [];
  var site = (D && D.site) || {};

  var bySlug = function (slug) {
    return products.filter(function (p) {
      return p.slug === slug;
    })[0] || null;
  };
  var byId = function (id) {
    return products.filter(function (p) {
      return p.id === id;
    })[0] || null;
  };
  var categoryOf = function (id) {
    return categories.filter(function (c) {
      return c.id === id;
    })[0] || { name: "توپا", nameEn: "TOPA" };
  };
  var stockOf = function (product, size) {
    if (!product) return 0;
    var row = product.sizes.filter(function (s) {
      return s.label === size;
    })[0];
    return row ? row.stock : 0;
  };
  var totalStock = function (product) {
    return product.sizes.reduce(function (sum, s) {
      return sum + s.stock;
    }, 0);
  };
  var discountPct = function (product) {
    return product.compareAt && product.compareAt > product.price
      ? Math.round((1 - product.price / product.compareAt) * 100)
      : 0;
  };

  /* ------------------------------------------------------------- cart */
  var cart = read(KEYS.cart, { items: [] });
  if (!cart || !Array.isArray(cart.items)) cart = { items: [] };
  // drop lines whose product no longer exists in the catalog
  cart.items = cart.items.filter(function (line) {
    return bySlug(line.slug) && line.qty > 0;
  });

  var emit = function (type) {
    document.dispatchEvent(new CustomEvent("topa:change", { detail: { type: type } }));
  };

  var saveCart = function () {
    write(KEYS.cart, cart);
    emit("cart");
  };

  var lineKey = function (slug, color, size) {
    return [slug, color || "", size || ""].join("|");
  };

  var addToCart = function (slug, opts) {
    var product = bySlug(slug);
    if (!product) return { ok: false, message: "محصول پیدا نشد" };
    var color = (opts && opts.color) || product.colors[0].name;
    var size = (opts && opts.size) || (product.sizes.filter(function (s) { return s.stock > 0; })[0] || {}).label;
    var qty = Math.max(1, Number((opts && opts.qty) || 1));
    if (!size) return { ok: false, message: "این محصول موجود نیست" };
    var stock = stockOf(product, size);
    if (!stock) return { ok: false, message: "این سایز تمام شده" };

    var key = lineKey(slug, color, size);
    var line = cart.items.filter(function (l) {
      return lineKey(l.slug, l.color, l.size) === key;
    })[0];

    if (line) {
      if (line.qty + qty > stock) {
        line.qty = stock;
        saveCart();
        return { ok: false, message: "بیشتر از موجودی این سایز نیست" };
      }
      line.qty += qty;
    } else {
      cart.items.push({ slug: slug, color: color, size: size, qty: Math.min(qty, stock) });
    }
    saveCart();
    return { ok: true, message: product.name + " به سبد اضافه شد" };
  };

  var setQty = function (slug, color, size, qty) {
    var product = bySlug(slug);
    var line = cart.items.filter(function (l) {
      return lineKey(l.slug, l.color, l.size) === lineKey(slug, color, size);
    })[0];
    if (!line || !product) return;
    if (qty > stockOf(product, size)) return;
    var next = Math.max(1, Math.min(Number(qty) || 1, stockOf(product, size) || 1));
    if (next === line.qty) return;
    line.qty = next;
    saveCart();
  };

  var removeLine = function (slug, color, size) {
    var key = lineKey(slug, color, size);
    cart.items = cart.items.filter(function (l) {
      return lineKey(l.slug, l.color, l.size) !== key;
    });
    saveCart();
  };

  var clearCart = function () {
    cart.items = [];
    saveCart();
  };

  var cartCount = function () {
    return cart.items.reduce(function (sum, l) {
      return sum + l.qty;
    }, 0);
  };

  /* ---------------------------------------------------------- pricing */
  var couponState = read(KEYS.coupon, null);

  var pricing = function () {
    var lines = cart.items.map(function (line) {
      var product = bySlug(line.slug);
      return {
        slug: line.slug,
        color: line.color,
        size: line.size,
        qty: line.qty,
        product: product,
        total: (product ? product.price : 0) * line.qty
      };
    });

    var items = lines.reduce(function (sum, l) { return sum + l.total; }, 0);
    var pieces = lines.reduce(function (sum, l) { return sum + l.qty; }, 0);
    var bundleCfg = site.bundle || { size: 3, percent: 15 };
    var bundle = pieces >= bundleCfg.size ? Math.round((items * bundleCfg.percent) / 100) : 0;

    var coupon = 0;
    var couponCode = null;
    if (couponState && couponState.code) {
      couponCode = couponState.code;
      coupon = Math.round((items * (couponState.percent || 0)) / 100);
    }
    // the two discounts never stack: the larger one applies (stated on every page)
    if (bundle && coupon && coupon > bundle) bundle = 0;
    else if (bundle && coupon) coupon = 0;

    var afterDiscount = items - bundle - coupon;
    var shipThreshold = site.freeShippingOver || 1200000;
    var shipCost = site.shipping && site.shipping.cost != null ? site.shipping.cost : 59000;
    var shipping = items >= shipThreshold || items === 0 ? 0 : shipCost;

    return {
      lines: lines,
      items: items,
      pieces: pieces,
      bundle: bundle,
      coupon: coupon,
      couponCode: couponCode,
      shipping: shipping,
      shipThreshold: shipThreshold,
      freeShippingGap: Math.max(0, shipThreshold - items),
      total: afterDiscount + shipping,
      savings: bundle + coupon
    };
  };

  var setCoupon = function (code) {
    var clean = String(code || "").trim().toUpperCase();
    if (!clean) {
      couponState = null;
      write(KEYS.coupon, null);
      emit("coupon");
      return { ok: false, message: "کد را وارد کن" };
    }
    var cfg = site.coupon || { code: "TOPA10", percent: 10 };
    if (clean !== cfg.code) {
      return { ok: false, message: "این کد معتبر نیست" };
    }
    couponState = { code: cfg.code, percent: cfg.percent };
    write(KEYS.coupon, couponState);
    emit("coupon");
    return { ok: true, message: "کد اعمال شد: " + fmtNum(cfg.percent) + "٪ تخفیف" };
  };

  var clearCoupon = function () {
    couponState = null;
    write(KEYS.coupon, null);
    emit("coupon");
  };

  /* -------------------------------------------------------- wishlist */
  var wish = read(KEYS.wish, []);
  if (!Array.isArray(wish)) wish = [];

  var isWished = function (slug) {
    return wish.indexOf(slug) !== -1;
  };

  var toggleWish = function (slug) {
    if (!bySlug(slug)) return false;
    var idx = wish.indexOf(slug);
    if (idx === -1) wish.push(slug);
    else wish.splice(idx, 1);
    write(KEYS.wish, wish);
    emit("wish");
    return idx === -1;
  };

  var wishCount = function () {
    return wish.length;
  };

  /* ---------------------------------------------------------- orders */
  var saveOrder = function (order) {
    var orders = read(KEYS.orders, []);
    if (!Array.isArray(orders)) orders = [];
    orders.unshift(order);
    write(KEYS.orders, orders.slice(0, 20));
  };

  var orderCode = function () {
    var n = Math.floor(1000 + Math.random() * 8999);
    return "TOPA-" + toFa(n);
  };

  window.TOPA = {
    site: site,
    products: products,
    categories: categories,
    keys: KEYS,
    toFa: toFa,
    fmtNum: fmtNum,
    money: money,
    esc: esc,
    bySlug: bySlug,
    byId: byId,
    categoryOf: categoryOf,
    stockOf: stockOf,
    totalStock: totalStock,
    discountPct: discountPct,
    cart: {
      items: function () { return cart.items.slice(); },
      add: addToCart,
      setQty: setQty,
      remove: removeLine,
      clear: clearCart,
      count: cartCount,
      pricing: pricing
    },
    coupon: { set: setCoupon, clear: clearCoupon, current: function () { return couponState; } },
    wish: { list: function () { return wish.slice(); }, has: isWished, toggle: toggleWish, count: wishCount },
    orders: { save: saveOrder, code: orderCode }
  };
})();
