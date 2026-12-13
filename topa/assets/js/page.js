/* ==========================================================================
   TOPA — page controllers: product page, shop filter/sort, cart & checkout,
   wishlist, contact form. Each controller no-ops when its page is absent.
   ========================================================================== */
(function () {
  "use strict";

  var T = window.TOPA;
  var UI = window.TOPA_UI;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function pic(base, alt, opts) {
    opts = opts || {};
    return (
      "<picture>" +
      '<source type="image/avif" srcset="/' + base + '-600.avif 600w, /' + base + '.avif 900w" sizes="' + (opts.sizes || "50vw") + '">' +
      '<source type="image/webp" srcset="/' + base + '-600.webp 600w, /' + base + '.webp 900w" sizes="' + (opts.sizes || "50vw") + '">' +
      '<img class="' + (opts.cls || "") + '" src="/' + base + '-600.webp" alt="' + T.esc(alt) + '" width="900" height="1125" loading="lazy" decoding="async">' +
      "</picture>"
    );
  }

  function cardHTML(p) {
    var cat = T.categoryOf(p.cat);
    var off = T.discountPct(p);
    var badge = p.badge
      ? '<span class="pill pill--' + p.badge.type + '">' +
        (p.badge.type === "sale" ? "٪" + T.toFa(off) + " تخفیف" : T.esc(p.badge.label)) +
        "</span>"
      : "";
    var sizes = p.sizes.filter(function (s) { return s.stock > 0; }).map(function (s) { return s.label; }).join("، ");
    return (
      '<li class="product-card">' +
      '<div class="product-card__media">' +
      '<a href="/product.html?p=' + p.slug + '" tabindex="-1" aria-hidden="true">' +
      pic(p.images[0], p.alt, { cls: "product-card__img" }) +
      (p.images[1] ? pic(p.images[1], "", { cls: "product-card__img product-card__img--alt" }) : "") +
      "</a>" +
      '<div class="product-card__badges">' + badge + "</div>" +
      '<button class="product-card__wish" type="button" data-wish="' + p.slug + '" aria-pressed="' + (T.wish.has(p.slug) ? "true" : "false") + '" aria-label="افزودن ' + T.esc(p.name) + ' به علاقه‌مندی‌ها">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 20s-7.5-4.4-7.5-9.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.7C19.5 15.6 12 20 12 20Z"/></svg></button>' +
      '<div class="product-card__quick"><button class="btn btn--accent" type="button" data-quick-add="' + p.slug + '">افزودن سریع · ' +
      (p.sizes.filter(function (s) { return s.stock > 0; })[0] || { label: "" }).label +
      "</button></div>" +
      "</div>" +
      '<div class="product-card__body">' +
      '<span class="product-card__cat">' + T.esc(cat.nameEn) + "</span>" +
      '<a class="product-card__title" href="/product.html?p=' + p.slug + '">' + T.esc(p.name) + "</a>" +
      '<div class="product-card__row"><span class="price">' +
      (p.compareAt ? "<s>" + T.fmtNum(p.compareAt) + "</s>" : "") +
      "<b>" + T.fmtNum(p.price) + "<small>" + T.site.currencyLabel + "</small></b>" +
      (sizes ? "<small>سایز " + sizes + "</small>" : "") +
      '</span><span class="swatches" aria-hidden="true">' +
      p.colors.slice(0, 3).map(function (c) { return '<i class="swatch" style="background:' + c.hex + '"></i>'; }).join("") +
      "</span></div></div></li>"
    );
  }

  /* ============================================================ product */
  function initProduct() {
    var root = $("#pdp");
    if (!root) return;

    var params = new URLSearchParams(window.location.search);
    var slug = params.get("p") || root.getAttribute("data-product");
    var product = T.bySlug(slug) || T.products[0];
    var state = { color: product.colors[0].name, size: null, qty: 1, shot: 0 };

    // default size: first in-stock
    var firstInStock = product.sizes.filter(function (s) { return s.stock > 0; })[0];
    state.size = firstInStock ? firstInStock.label : null;

    document.title = product.name + " | توپا — " + T.categoryOf(product.cat).name;
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", product.short + " خرید آنلاین از توپا با ارسال ۲۴ ساعته و ۷ روز تعویض.");

    $("[data-pdp-name]").textContent = product.name;
    $("[data-pdp-en]").textContent = product.nameEn;
    $("[data-pdp-short]").textContent = product.short;
    $("[data-pdp-crumb-name]").textContent = product.name;
    var crumbCat = $("[data-pdp-crumb-cat]");
    crumbCat.textContent = T.categoryOf(product.cat).name;
    crumbCat.setAttribute("href", "shop.html?cat=" + product.cat);

    // price
    var priceBox = $("[data-pdp-price]");
    var html = "";
    if (product.compareAt) html += "<s>" + T.fmtNum(product.compareAt) + " تومان</s>";
    html += "<b>" + T.fmtNum(product.price) + "<small> تومان</small></b>";
    if (product.compareAt) html += '<span class="pill pill--sale">٪' + T.toFa(T.discountPct(product)) + " تخفیف</span>";
    priceBox.innerHTML = html;
    $("[data-pdp-ship]").textContent =
      (product.price >= (T.site.freeShippingOver || 1200000) ? "این محصول ارسال رایگان دارد" : "هزینهٔ ارسال " + T.money((T.site.shipping || {}).cost || 59000)) +
      " · تهران ۲۴ تا ۴۸ ساعت";

    // spec
    $("[data-pdp-spec]").innerHTML =
      "<div><dt>پارچه</dt><dd>" + T.esc(product.fabric) + "</dd></div>" +
      "<div><dt>فرم</dt><dd>" + T.esc(product.fit) + "</dd></div>" +
      "<div><dt>نگهداری</dt><dd>" + T.esc(product.care) + "</dd></div>" +
      "<div><dt>دسته</dt><dd>" + T.esc(T.categoryOf(product.cat).name) + "</dd></div>";
    $("[data-pdp-sizes]").innerHTML = product.sizes
      .map(function (s, i) {
        var chest = ["۷۸–۸۲", "۸۳–۸۷", "۸۸–۹۳", "۹۴–۹۹", "۱۰۰–۱۰۵"][i] || "—";
        var crop = ["۳۶", "۳۸", "۴۰", "۴۲", "۴۴"][i] || "—";
        return (
          "<tr><th scope=\"row\">" + s.label + "</th><td>" + chest + "</td><td>" + crop + "</td><td>" +
          (s.stock ? T.fmtNum(s.stock) + " عدد" : '<span style="color:var(--bad)">ناموجود</span>') + "</td></tr>"
        );
      })
      .join("");
    $("[data-pdp-fit]").innerHTML =
      "<p><b>مناسب:</b> " + T.esc(product.forWho) + "</p><p><b>مناسب نیست اگر:</b> " + T.esc(product.notFor) + "</p>";
    $("[data-pdp-details]").innerHTML = product.details.map(function (d) { return "<li>" + T.esc(d) + "</li>"; }).join("");

    // gallery
    function renderGallery() {
      var shots = product.images;
      var main = product.images[state.shot];
      var galleryMain = $("#galleryMain");
      galleryMain.querySelector("picture").innerHTML =
        '<source type="image/avif" srcset="' + main + '.avif">' +
        '<source type="image/webp" srcset="' + main + '.webp">' +
        '<img id="galleryImg" src="' + main + '.webp" alt="' + T.esc(product.alt) + (state.shot ? " — نمای جزئیات" : "") + '" width="900" height="1125" fetchpriority="high" decoding="async">';
      galleryMain.dataset.zoom = "off";
      $("#galleryThumbs").innerHTML = shots
        .map(function (s, i) {
          return (
            '<button class="gallery__thumb" type="button" data-shot="' + i + '" aria-current="' + (i === state.shot ? "true" : "false") +
            '" aria-label="تصویر ' + T.toFa(i + 1) + '"><picture>' +
            '<source type="image/avif" srcset="' + s + '.avif">' +
            '<source type="image/webp" srcset="' + s + '.webp">' +
            '<img src="' + s + '.webp" alt="" loading="lazy" width="300" height="300"></picture></button>'
          );
        })
        .join("");
    }

    $("#galleryThumbs").addEventListener("click", function (event) {
      var btn = event.target.closest("[data-shot]");
      if (!btn) return;
      state.shot = Number(btn.getAttribute("data-shot"));
      renderGallery();
    });

    var galleryMain = $("#galleryMain");
    function toggleZoom() {
      var on = galleryMain.classList.toggle("is-zoom");
      galleryMain.style.cursor = on ? "zoom-out" : "zoom-in";
    }
    galleryMain.addEventListener("click", toggleZoom);
    galleryMain.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleZoom();
      }
    });
    galleryMain.addEventListener("mousemove", function (event) {
      if (!galleryMain.classList.contains("is-zoom")) return;
      var rect = galleryMain.getBoundingClientRect();
      var x = ((event.clientX - rect.left) / rect.width) * 100;
      var y = ((event.clientY - rect.top) / rect.height) * 100;
      var img = $("#galleryImg");
      if (img) img.style.transformOrigin = x + "% " + y + "%";
    });

    // colours
    $("#colorRow").innerHTML = product.colors
      .map(function (c) {
        return '<button class="color-opt" type="button" role="radio" aria-checked="' + (c.name === state.color) + '" data-color="' + T.esc(c.name) + '"><i style="background:' + c.hex + '"></i>' + T.esc(c.name) + "</button>";
      })
      .join("");

    // sizes
    function renderSizes() {
      $("#sizeRow").innerHTML = product.sizes
        .map(function (s) {
          var out = s.stock === 0;
          return (
            '<button class="size-opt" type="button" role="radio" aria-checked="' + (s.label === state.size) + '" data-size="' + s.label + '"' +
            (out ? ' disabled title="ناموجود"' : "") + ">" + s.label + "</button>"
          );
        })
        .join("");
    }

    function paintStock() {
      var stock = T.stockOf(product, state.size);
      var line = $("#stockLine");
      var text = $("[data-stock-text]");
      line.classList.remove("is-low", "is-out");
      if (!state.size) {
        line.classList.add("is-out");
        text.textContent = "سایز را انتخاب کن";
      } else if (stock === 0) {
        line.classList.add("is-out");
        text.textContent = "این سایز تمام شد — سایز دیگری را انتخاب کن";
      } else if (stock <= 3) {
        line.classList.add("is-low");
        text.innerHTML = "فقط <b>" + T.fmtNum(stock) + "</b> عدد در سایز " + T.esc(state.size) + " <em>· موجودی واقعی</em>";
      } else {
        text.innerHTML = "موجود در سایز " + T.esc(state.size) + " <em>· ارسال ۲۴ ساعته</em>";
      }
      var sticky = $("[data-sticky-size]");
      if (sticky) sticky.textContent = state.size ? "سایز " + state.size + " · تعداد " + T.fmtNum(state.qty) : "سایز را انتخاب کن";
    }

    $("#colorRow").addEventListener("click", function (event) {
      var btn = event.target.closest("[data-color]");
      if (!btn) return;
      state.color = btn.getAttribute("data-color");
      $$("[data-color]", $("#colorRow")).forEach(function (b) {
        b.setAttribute("aria-checked", b === btn ? "true" : "false");
      });
      $("[data-color-label]").textContent = state.color;
      // colours can carry different stock (kept honest: same sizes table applies only to the colour shown)
      renderSizes();
      paintStock();
    });

    $("#sizeRow").addEventListener("click", function (event) {
      var btn = event.target.closest("[data-size]");
      if (!btn || btn.disabled) return;
      state.size = btn.getAttribute("data-size");
      $$("[data-size]", $("#sizeRow")).forEach(function (b) {
        b.setAttribute("aria-checked", b === btn ? "true" : "false");
      });
      state.qty = 1;
      $("[data-qty-value]").textContent = T.toFa(1);
      paintStock();
    });

    $$("[data-qty]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var step = Number(btn.getAttribute("data-qty"));
        var stock = T.stockOf(product, state.size) || 1;
        state.qty = Math.min(stock, Math.max(1, state.qty + step));
        $("[data-qty-value]").textContent = T.toFa(state.qty);
        paintStock();
      });
    });

    function addNow() {
      if (!state.size) {
        UI.toast("اول سایز را انتخاب کن", "error");
        return;
      }
      var result = T.cart.add(product.slug, { color: state.color, size: state.size, qty: state.qty });
      UI.toast(result.message, result.ok ? null : "error");
      if (result.ok) UI.open("cartDrawer");
    }

    $$("[data-add-to-cart]").forEach(function (btn) { btn.addEventListener("click", addNow); });

    var wishBtn = $("[data-wish-current]");
    wishBtn.setAttribute("aria-pressed", T.wish.has(product.slug) ? "true" : "false");
    wishBtn.addEventListener("click", function () {
      var on = T.wish.toggle(product.slug);
      wishBtn.setAttribute("aria-pressed", on ? "true" : "false");
      UI.toast(on ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد");
    });

    // related: same category first, then newest different ones
    var related = T.products
      .filter(function (p) { return p.slug !== product.slug; })
      .sort(function (a, b) {
        var sa = a.cat === product.cat ? 0 : 1;
        var sb = b.cat === product.cat ? 0 : 1;
        return sa - sb;
      })
      .slice(0, 4);
    var rel = $("#relatedGrid");
    if (rel) {
      rel.innerHTML = '<ul class="product-grid" role="list">' + related.map(cardHTML).join("") + "</ul>";
    }

    // sticky price
    var stickyPrice = $("[data-sticky-price]");
    if (stickyPrice) stickyPrice.textContent = T.money(product.price);

    renderGallery();
    renderSizes();
    paintStock();
  }

  /* =============================================================== shop */
  function initShop() {
    var wrap = $("#shopGrid");
    if (!wrap) return;
    var params = new URLSearchParams(window.location.search);
    var state = {
      cat: params.get("cat") || "all",
      sort: params.get("sort") || "popular",
      tag: params.get("tag") || null,
      q: params.get("q") || ""
    };
    var PAGE = 8;
    var shown = PAGE;

    var sortSelect = $("#sortSelect");
    if (sortSelect && state.sort) sortSelect.value = state.sort;

    function matches(p) {
      if (state.cat !== "all" && p.cat !== state.cat) return false;
      if (state.tag === "new" && !(p.badge && p.badge.type === "new")) return false;
      if (state.tag === "sale" && !p.compareAt) return false;
      if (state.tag === "set" && p.cat !== "set") return false;
      if (state.q) {
        var hay = (p.name + " " + p.nameEn + " " + p.short + " " + T.categoryOf(p.cat).name).toLowerCase();
        if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
      }
      return true;
    }

    function sorted(list) {
      var key = function (p) { return p.rank || 99; };
      var copy = list.slice();
      if (state.sort === "price-asc") copy.sort(function (a, b) { return a.price - b.price; });
      else if (state.sort === "price-desc") copy.sort(function (a, b) { return b.price - a.price; });
      else if (state.sort === "new") copy.sort(function (a, b) {
        var na = a.badge && a.badge.type === "new" ? 0 : 1;
        var nb = b.badge && b.badge.type === "new" ? 0 : 1;
        return na - nb;
      });
      else copy.sort(function (a, b) { return key(a) - key(b); });
      return copy;
    }

    function syncURL() {
      var next = new URLSearchParams();
      if (state.cat !== "all") next.set("cat", state.cat);
      if (state.tag) next.set("tag", state.tag);
      if (state.q) next.set("q", state.q);
      if (state.sort !== "popular") next.set("sort", state.sort);
      var qs = next.toString();
      window.history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : ""));
    }

    function render() {
      var list = sorted(T.products.filter(matches));
      var slice = list.slice(0, shown);
      wrap.innerHTML = list.length
        ? '<ul class="product-grid" role="list">' + slice.map(cardHTML).join("") + "</ul>"
        : "";
      $("#shopEmpty").hidden = list.length > 0;
      $("[data-result-count]").textContent = T.fmtNum(list.length);
      var status = $("#resultStatus");
      if (status) status.textContent = T.fmtNum(list.length) + " محصول نمایش داده شد";
      // keep chips in sync
      $$("[data-filter]").forEach(function (chip) {
        chip.setAttribute("aria-pressed", chip.getAttribute("data-filter") === state.cat ? "true" : "false");
      });
      // "more" only when there is more than one page of results at 8 cards
      var more = $("#shopMore");
      if (list.length > shown) {
        if (!more) {
          more = document.createElement("div");
          more.id = "shopMore";
          more.className = "shop-more";
          more.innerHTML = '<button class="btn btn--ghost" type="button">نمایش بیشتر (' + T.fmtNum(list.length - shown) + ")</button>";
          wrap.after(more);
          more.addEventListener("click", function () { shown += PAGE; render(); });
        } else {
          more.innerHTML = '<button class="btn btn--ghost" type="button">نمایش بیشتر (' + T.fmtNum(list.length - shown) + ")</button>";
        }
      } else if (more) more.remove();
      syncURL();
    }

    $("#filterChips").addEventListener("click", function (event) {
      var chip = event.target.closest("[data-filter]");
      if (!chip) return;
      state.cat = chip.getAttribute("data-filter");
      state.tag = null;
      shown = PAGE;
      render();
    });

    sortSelect &&
      sortSelect.addEventListener("change", function () {
        state.sort = sortSelect.value;
        shown = PAGE;
        render();
      });

    var clear = $("[data-clear-filters]");
    clear &&
      clear.addEventListener("click", function () {
        state.cat = "all";
        state.tag = null;
        state.q = "";
        shown = PAGE;
        render();
      });

    render();
  }

  /* =============================================================== cart */
  function initCart() {
    var table = $("#cartTable");
    if (!table) return;
    var steps = $("#checkoutSteps");

    function paint() {
      var pricing = T.cart.pricing();
      var empty = $("#emptyCart");
      var content = $("#cartContent");
      var success = $("#orderSuccess");
      if (success && !success.hidden) return;

      empty.hidden = pricing.pieces > 0;
      content.hidden = pricing.pieces === 0;

      table.innerHTML = pricing.lines
        .map(function (line) {
          var p = line.product;
          return (
            '<div class="cart-row" data-line="' + T.esc(line.slug + "|" + line.color + "|" + line.size) + '">' +
            '<a href="/product.html?p=' + p.slug + '"><img src="' + p.images[0] + '-600.webp" alt="' + T.esc(p.name) + '" width="92" height="115" loading="lazy"></a>' +
            "<div>" +
            '<a class="cart-row__title" href="/product.html?p=' + p.slug + '">' + T.esc(p.name) + "</a>" +
            '<div class="cart-row__cat">' + T.esc(T.categoryOf(p.cat).name) + "</div>" +
            '<div class="cart-row__opts">رنگ: ' + T.esc(line.color) + " · سایز: " + T.esc(line.size) + "</div>" +
            '<div class="cart-row__ops"><span class="qty">' +
            '<button type="button" data-inc="-1" aria-label="کاهش تعداد">−</button>' +
            "<output>" + T.fmtNum(line.qty) + "</output>" +
            '<button type="button" data-inc="1" aria-label="افزایش تعداد">+</button>' +
            '</span><button type="button" class="cart-line__remove" data-remove>حذف از سبد</button></div>' +
            "</div>" +
            '<div class="cart-row__total">' + T.money(line.total) + "<small>" + T.money(p.price) + " × " + T.fmtNum(line.qty) + "</small></div></div>"
          );
        })
        .join("");

      $("#sumItems").textContent = T.money(pricing.items);
      $("#sumBundle").textContent = pricing.bundle ? "−" + T.money(pricing.bundle) : "۰ تومان";
      var couponRow = $("#sumCouponRow");
      couponRow.hidden = !pricing.coupon;
      if (pricing.coupon) $("#sumCoupon").textContent = "−" + T.money(pricing.coupon);
      $("#sumShip").textContent = pricing.shipping ? T.money(pricing.shipping) : "رایگان";
      $("#sumFreeRow").hidden = !(pricing.items >= pricing.shipThreshold && pricing.items > 0);
      $("#sumTotal").textContent = T.money(pricing.total);
      var notice = $("#sumNotice");
      if (pricing.pieces > 0 && pricing.pieces < 3) {
        notice.textContent = "با " + T.fmtNum(3 - pricing.pieces) + " قطعهٔ دیگر، ۱۵٪ تخفیف ست خودکار اعمال می‌شود.";
      } else if (pricing.bundle) {
        notice.textContent = "تخفیف ست سه‌تایی اعمال شد.";
      } else if (pricing.coupon) {
        notice.textContent = "کد تخفیف اعمال شد؛ تخفیف ست با کد جمع نمی‌شود.";
      } else {
        notice.textContent = "با ۳ قطعه، ۱۵٪ تخفیف ست خودکار اعمال می‌شود.";
      }
    }

    table.addEventListener("click", function (event) {
      var btn = event.target.closest("button");
      if (!btn) return;
      var row = btn.closest("[data-line]");
      if (!row) return;
      var parts = row.getAttribute("data-line").split("|");
      var line = T.cart.items().filter(function (l) { return l.slug === parts[0] && l.color === parts[1] && l.size === parts[2]; })[0];
      if (!line) return;
      if (btn.hasAttribute("data-inc")) {
        var next = line.qty + Number(btn.getAttribute("data-inc"));
        if (next < 1) T.cart.remove(parts[0], parts[1], parts[2]);
        else {
          T.cart.setQty(parts[0], parts[1], parts[2], next);
          if (next > T.stockOf(line.product, parts[2])) UI.toast("موجودی این سایز همین‌قدر است", "error");
        }
      }
      if (btn.hasAttribute("data-remove")) {
        T.cart.remove(parts[0], parts[1], parts[2]);
        UI.toast("از سبد حذف شد");
      }
    });

    $("#couponForm").addEventListener("submit", function (event) {
      event.preventDefault();
      var input = $("#couponInput");
      var result = T.coupon.set(input.value);
      var state = $("#couponState");
      state.textContent = result.message + (result.ok ? "" : " — کد نمایشی: " + (T.site.coupon || {}).code);
      state.className = "coupon__state " + (result.ok ? "is-ok" : "is-bad");
      if (result.ok) {
        input.value = "";
        paint();
      }
    });

    document.addEventListener("topa:change", function (event) {
      if (event.detail && (event.detail.type === "cart" || event.detail.type === "coupon")) paint();
    });

    // validation helpers
    var toLatin = function (s) {
      return String(s || "").replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); });
    };
    function setError(id, message) {
      var holder = $("#" + id + "Err");
      var field = $("#" + id);
      if (holder) holder.textContent = message || "";
      if (field) field.setAttribute("aria-invalid", message ? "true" : "false");
      return !message;
    }

    var form = $("#checkoutForm");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var pricing = T.cart.pricing();
      if (!pricing.pieces) {
        UI.toast("سبد خالی است", "error");
        return;
      }
      var ok = true;
      ok = setError("sName", $("#sName").value.trim().length < 3 ? "نام و نام خانوادگی را کامل بنویس" : "") && ok;
      var phone = toLatin($("#sPhone").value).replace(/[\s-]/g, "");
      ok = setError("sPhone", !/^0?9\d{9}$/.test(phone) ? "شمارهٔ موبایل باید ۱۱ رقم و با ۰۹ شروع شود" : "") && ok;
      ok = setError("sCity", $("#sCity").value.trim().length < 2 ? "شهر را بنویس" : "") && ok;
      ok = setError("sAddress", $("#sAddress").value.trim().length < 10 ? "نشانی کامل‌تر بنویس (حداقل ۱۰ نویسه)" : "") && ok;
      var status = $("#checkoutStatus");
      if (!ok) {
        status.textContent = "چند فیلد نیاز به اصلاح دارد.";
        status.style.color = "var(--bad)";
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }
      status.textContent = "";
      var order = {
        code: T.orders.code(),
        at: new Date().toISOString(),
        items: pricing.lines.map(function (l) {
          return { slug: l.slug, name: l.product.name, color: l.color, size: l.size, qty: l.qty, price: l.product.price };
        }),
        itemsTotal: pricing.items,
        bundle: pricing.bundle,
        coupon: pricing.coupon,
        shipping: pricing.shipping,
        total: pricing.total,
        pay: (form.querySelector('input[name="pay"]:checked') || {}).value || "cod",
        customer: { name: $("#sName").value.trim(), phone: phone, city: $("#sCity").value.trim(), address: $("#sAddress").value.trim() }
      };
      T.orders.save(order);
      T.cart.clear();

      $("#cartContent").hidden = true;
      var success = $("#orderSuccess");
      success.hidden = false;
      $("#orderCode").textContent = order.code;
      if (steps) {
        $$("li", steps).forEach(function (li) { li.classList.add("is-done"); li.removeAttribute("aria-current"); });
      }
      success.setAttribute("tabindex", "-1");
      success.focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    paint();
  }

  /* =========================================================== wishlist */
  function initWishlist() {
    var grid = $("#wishGrid");
    if (!grid) return;
    function paint() {
      var list = T.wish.list().map(T.bySlug).filter(Boolean);
      $("#wishCount").textContent = T.fmtNum(list.length);
      $("#wishEmpty").hidden = list.length > 0;
      grid.innerHTML = list.length ? '<ul class="product-grid" role="list">' + list.map(cardHTML).join("") + "</ul>" : "";
    }
    document.addEventListener("topa:change", function (event) {
      if (event.detail && event.detail.type === "wish") paint();
    });
    paint();
  }

  /* ============================================================ contact */
  function initContact() {
    var form = $("#contactForm");
    if (!form) return;
    var toLatin = function (s) {
      return String(s || "").replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); });
    };
    function setError(id, msg) {
      var holder = $("#" + id + "Err");
      var field = $("#" + id);
      if (holder) holder.textContent = msg || "";
      if (field) field.setAttribute("aria-invalid", msg ? "true" : "false");
      return !msg;
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var ok = true;
      ok = setError("cName", $("#cName").value.trim().length < 2 ? "نامت را بنویس" : "") && ok;
      var contact = $("#cPhone").value.trim();
      var isPhone = /^0?9\d{9}$/.test(toLatin(contact).replace(/[\s-]/g, ""));
      var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact);
      ok = setError("cPhone", !isPhone && !isEmail ? "شمارهٔ موبایل یا ایمیل درست وارد کن" : "") && ok;
      ok = setError("cMsg", $("#cMsg").value.trim().length < 10 ? "پیامت را کامل‌تر بنویس" : "") && ok;
      var status = $("#formStatus");
      if (!ok) {
        status.textContent = "فرم کامل نیست؛ فیلدهای مشخص‌شده را اصلاح کن.";
        status.style.color = "var(--bad)";
        var bad = form.querySelector('[aria-invalid="true"]');
        if (bad) bad.focus();
        return;
      }
      status.style.color = "var(--good)";
      status.textContent = "پیام نمایشی ثبت شد — این فرم به سروری ارسال نمی‌شود. برای پاسخ واقعی به hello@topa.shop ایمیل بزن.";
      form.reset();
    });
  }

  function boot() {
    initProduct();
    initShop();
    initCart();
    initWishlist();
    initContact();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
