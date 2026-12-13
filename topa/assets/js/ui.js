/* ==========================================================================
   TOPA — shared UI: drawer/overlay plumbing, focus trap, cart drawer render,
   search, announce bar, reveals, countdown, toasts, card helpers.
   Everything degrades: with JS off, pages still show the rendered catalog,
   the free-shipping rule and every product card link.
   ========================================================================== */
(function () {
  "use strict";

  var T = window.TOPA;
  var icon = window.svgIcon;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var motionOK = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

  /* ------------------------------------------------------------- toast */
  function toast(message, kind) {
    var box = $("#toasts");
    if (!box) return;
    var el = document.createElement("div");
    el.className = "toast" + (kind ? " is-" + kind : "");
    el.innerHTML = icon(kind === "error" ? "alert" : "check") + "<span>" + T.esc(message) + "</span>";
    box.appendChild(el);
    // only the latest message stays on screen
    while (box.children.length > 2) box.removeChild(box.firstElementChild);
    window.setTimeout(function () {
      el.style.opacity = "0";
      el.style.translate = "0 8px";
      el.style.transition = "opacity .25s ease, translate .25s ease";
      window.setTimeout(function () { el.remove(); }, 280);
    }, 2600);
  }

  /* --------------------------------------------------- drawer plumbing */
  var openEl = null;
  var lastFocus = null;

  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

  function trapTab(event) {
    if (!openEl || event.key !== "Tab") return;
    var nodes = $$(FOCUSABLE, openEl).filter(function (n) { return n.offsetParent !== null; });
    if (!nodes.length) return;
    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function open(id) {
    var el = document.getElementById(id);
    if (!el) return;
    lastFocus = document.activeElement;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    openEl = el;
    document.body.classList.add("is-locked");
    $$("[data-open]").forEach(function (btn) {
      if (btn.getAttribute("data-open") === id || btn.getAttribute("data-open") === id.replace("Drawer", "")) {
        btn.setAttribute("aria-expanded", "true");
      }
    });
    window.setTimeout(function () {
      var target = $("button[data-close]", el);
      var focusables = $$(FOCUSABLE, el).filter(function (n) { return n.offsetParent !== null; });
      (target || focusables[0] || el).focus({ preventScroll: true });
    }, 60);
    document.addEventListener("keydown", onKey);
  }

  function close() {
    if (!openEl) return;
    var el = openEl;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    openEl = null;
    document.body.classList.remove("is-locked");
    $$("[data-open]").forEach(function (btn) { btn.setAttribute("aria-expanded", "false"); });
    document.removeEventListener("keydown", onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
    if (el.id === "searchOverlay") { /* keep the query so re-open feels continuous */ }
  }

  function onKey(event) {
    if (event.key === "Escape") {
      close();
      return;
    }
    trapTab(event);
  }

  /* ------------------------------------------------------ cart drawer */
  function shipText(pricing) {
    if (pricing.items === 0) return { text: "ارسال رایگان از", left: T.money(pricing.shipThreshold) };
    if (pricing.freeShippingGap === 0) return { text: "ارسال رایگان فعال شد", left: "" };
    return { text: "تا ارسال رایگان", left: T.money(pricing.freeShippingGap) };
  }

  function renderCart() {
    var pricing = T.cart.pricing();
    var lines = $("[data-cart-lines]");
    var empty = $("[data-cart-empty]");
    var foot = $("[data-cart-foot]");
    var label = $("[data-cart-label]");
    if (label) label.textContent = pricing.pieces ? T.fmtNum(pricing.pieces) + " قطعه" : "خالی";
    if (empty) empty.hidden = pricing.pieces > 0;
    if (foot) foot.hidden = pricing.pieces === 0;
    if (lines) {
      lines.innerHTML = pricing.lines
        .map(function (line) {
          var p = line.product;
          var img = p.images[0] + "-600.webp";
          return (
            '<li class="cart-line" data-line="' + T.esc(line.slug + "|" + line.color + "|" + line.size) + '">' +
            '<img src="' + img + '" alt="' + T.esc(p.name) + '" width="76" height="96" loading="lazy">' +
            '<div><a class="cart-line__name" href="product.html?p=' + p.slug + '">' + T.esc(p.name) + "</a>" +
            '<div class="cart-line__meta">' + T.esc(line.color) + " · سایز " + T.esc(line.size) + "</div>" +
            '<div class="cart-line__foot"><span class="qty">' +
            '<button type="button" data-inc="-1" aria-label="کاهش تعداد ' + T.esc(p.name) + '">−</button>' +
            "<output>" + T.fmtNum(line.qty) + "</output>" +
            '<button type="button" data-inc="1" aria-label="افزایش تعداد ' + T.esc(p.name) + '">+</button>' +
            "</span>" +
            '<button type="button" class="cart-line__remove" data-remove>حذف</button>' +
            "</div></div>" +
            '<span class="cart-line__price">' + T.money(line.total) + "</span></li>"
          );
        })
        .join("");
    }
    var total = $("[data-cart-total]");
    if (total) total.textContent = T.money(pricing.total);
    var benefit = $("[data-cart-benefit]");
    if (benefit) {
      var saved = pricing.savings;
      benefit.hidden = !saved;
      benefit.innerHTML = saved
        ? icon("gift") + "<span>تخفیف این سبد: " + T.money(saved) +
          (pricing.bundle ? " (ست سه‌تایی)" : "") + (pricing.coupon ? " (کد " + T.esc(pricing.couponCode || "") + ")" : "") + "</span>"
        : "";
    }
    var ship = shipText(pricing);
    var shipTextEl = $("[data-ship-text]");
    var shipLeft = $("[data-ship-left]");
    var fill = $("[data-ship-fill]");
    if (shipTextEl) shipTextEl.textContent = ship.text;
    if (shipLeft) shipLeft.textContent = ship.left;
    if (fill) fill.style.width = Math.min(100, (pricing.items / pricing.shipThreshold) * 100) + "%";

    // badges everywhere
    var count = T.cart.count();
    $$("[data-cart-count]").forEach(function (el) {
      el.textContent = T.fmtNum(count);
      el.dataset.empty = count === 0 ? "true" : "false";
      el.classList.add("is-bump");
      window.setTimeout(function () { el.classList.remove("is-bump"); }, 260);
    });
    var wc = T.wish.count();
    $$("[data-wish-count]").forEach(function (el) {
      el.textContent = T.fmtNum(wc);
      el.dataset.empty = wc === 0 ? "true" : "false";
    });
    $$("[data-wish]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", T.wish.has(btn.getAttribute("data-wish")) ? "true" : "false");
    });
  }

  function bindCartDrawer() {
    var drawer = $("#cartDrawer");
    if (!drawer) return;
    drawer.addEventListener("click", function (event) {
      var btn = event.target.closest("button");
      if (!btn) return;
      var li = btn.closest("[data-line]");
      if (!li) return;
      var parts = li.getAttribute("data-line").split("|");
      var line = T.cart.items().filter(function (l) { return l.slug === parts[0] && l.color === parts[1] && l.size === parts[2]; })[0];
      if (!line) return;
      if (btn.hasAttribute("data-inc")) {
        var next = line.qty + Number(btn.getAttribute("data-inc"));
        if (next < 1) T.cart.remove(parts[0], parts[1], parts[2]);
        else if (next > T.stockOf(line.product, parts[2])) toast("موجودی این سایز همین‌قدر است", "error");
        else T.cart.setQty(parts[0], parts[1], parts[2], next);
      }
      if (btn.hasAttribute("data-remove")) {
        T.cart.remove(parts[0], parts[1], parts[2]);
        toast("از سبد حذف شد");
      }
    });
  }

  /* ------------------------------------------------------------ search */
  function scoreProduct(p, q) {
    var hay = [p.name, p.nameEn, p.short, p.fabric, T.categoryOf(p.cat).name, p.colors.map(function (c) { return c.name; }).join(" ")]
      .join(" ")
      .toLowerCase();
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    var score = 0;
    words.forEach(function (w) {
      if (hay.indexOf(w) !== -1) score += 1;
      if (p.name.toLowerCase().indexOf(w) !== -1) score += 2;
    });
    if (q === "تخفیف" && p.compareAt) score += 3;
    if (q === "ست" && p.cat === "set") score += 3;
    return score;
  }

  function bindSearch() {
    var overlay = $("#searchOverlay");
    var input = $("#searchInput");
    var results = $("#searchResults");
    if (!overlay || !input || !results) return;

    function render() {
      var q = input.value.trim();
      if (!q) {
        results.innerHTML = '<p class="search__empty">نام محصول، رنگ یا دسته را بنویس؛ مثلاً «ساتن» یا «لیلاس».</p>';
        return;
      }
      var found = T.products
        .map(function (p) { return { p: p, s: scoreProduct(p, q) }; })
        .filter(function (row) { return row.s > 0; })
        .sort(function (a, b) { return b.s - a.s; })
        .slice(0, 5)
        .map(function (row) { return row.p; });

      if (!found.length) {
        results.innerHTML = '<p class="search__empty">چیزی پیدا نشد. «بافت»، «ساتن» یا «هودی» را امتحان کن.</p>';
        return;
      }
      results.innerHTML = found
        .map(function (p) {
          return (
            '<a class="search-result" href="product.html?p=' + p.slug + '">' +
            '<img src="' + p.images[0] + '-600.webp" alt="" width="56" height="70" loading="lazy">' +
            "<span><b>" + T.esc(p.name) + "</b><small>" + T.esc(T.categoryOf(p.cat).name) + " · " + T.esc(p.colors[0].name) + "</small></span>" +
            '<span class="search-result__price">' + T.money(p.price) + "</span></a>"
          );
        })
        .join("");
    }

    input.addEventListener("input", render);
    $("#searchSuggest") &&
      $("#searchSuggest").addEventListener("click", function (event) {
        var chip = event.target.closest("[data-term]");
        if (!chip) return;
        input.value = chip.getAttribute("data-term");
        render();
        input.focus();
      });
    render();
  }

  /* ------------------------------------------------------- announce bar */
  function initAnnounce() {
    var bar = $("#announce");
    if (!bar) return;
    var hidden = false;
    try { hidden = localStorage.getItem(T.keys.hidden) === "1"; } catch (e) { /* ignore */ }
    bar.hidden = hidden;
    var btn = $("#announceClose");
    btn &&
      btn.addEventListener("click", function () {
        bar.hidden = true;
        try { localStorage.setItem(T.keys.hidden, "1"); } catch (e) { /* ignore */ }
      });
  }

  /* --------------------------------------------------- sticky header */
  function initHeader() {
    var header = $("#siteHeader");
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* -------------------------------------------------------- reveals */
  function initReveal(root) {
    var items = $$(".reveal:not(.is-in)", root || document);
    if (!items.length) return;
    if (!motionOK || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach(function (el) { io.observe(el); });
  }

  /* ----------------------------------------------------------- tilt */
  function initTilt() {
    var frames = $$("[data-tilt]");
    if (!frames.length || !motionOK) return;
    frames.forEach(function (frame) {
      frame.parentElement.style.perspective = "1200px";
      frame.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse") return;
        var rect = frame.getBoundingClientRect();
        var rx = ((event.clientY - rect.top) / rect.height - 0.5) * -6;
        var ry = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
        frame.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      });
      frame.addEventListener("pointerleave", function () {
        frame.style.transform = "";
      });
    });
  }

  /* ----------------------------------------------------- parallax */
  function initParallax() {
    var nodes = $$("[data-parallax]");
    if (!nodes.length || !motionOK) return;
    var ticking = false;
    var run = function () {
      ticking = false;
      nodes.forEach(function (node) {
        var rect = node.getBoundingClientRect();
        var travel = Number(node.getAttribute("data-parallax") || 10);
        var progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        node.style.transform = "translate3d(0," + (progress * travel).toFixed(1) + "px,0)";
      });
    };
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(run);
    }, { passive: true });
    run();
  }

  /* --------------------------------------------------- countdown */
  function initCountdown() {
    var box = $("#countdown");
    if (!box) return;
    var end = new Date(box.getAttribute("data-end")).getTime();
    var cells = { d: $('[data-cd="d"]', box), h: $('[data-cd="h"]', box), m: $('[data-cd="m"]', box), s: $('[data-cd="s"]', box) };
    var pad = function (n) { return T.toFa(String(Math.max(0, n)).padStart(2, "0")); };

    var tick = function () {
      var left = end - Date.now();
      if (left <= 0) {
        box.classList.add("is-over");
        Object.keys(cells).forEach(function (k) { cells[k].textContent = pad(0); });
        var copy = box.parentElement.querySelector("p");
        if (copy) copy.textContent = "این کمپین تمام شد؛ تخفیف ست همچنان برای سبدهای سه‌قطعه‌ای اعمال می‌شود.";
        window.clearInterval(timer);
        return;
      }
      var s = Math.floor(left / 1000);
      cells.d.textContent = pad(Math.floor(s / 86400));
      cells.h.textContent = pad(Math.floor((s % 86400) / 3600));
      cells.m.textContent = pad(Math.floor((s % 3600) / 60));
      cells.s.textContent = pad(s % 60);
    };
    var timer = window.setInterval(tick, 1000);
    tick();
  }

  /* --------------------------------------------------- misc wiring */
  function bindGlobal() {
    document.addEventListener("click", function (event) {
      var opener = event.target.closest("[data-open]");
      if (opener) {
        event.preventDefault();
        var map = { cart: "cartDrawer", search: "searchOverlay", mobileNav: "mobileNav" };
        open(map[opener.getAttribute("data-open")] || opener.getAttribute("data-open"));
        if (map[opener.getAttribute("data-open")] === "searchOverlay") {
          window.setTimeout(function () { var i = $("#searchInput"); i && i.focus(); }, 120);
        }
        return;
      }
      if (event.target.closest("[data-close]")) {
        close();
        return;
      }
      var wishBtn = event.target.closest("[data-wish]");
      if (wishBtn) {
        event.preventDefault();
        var on = T.wish.toggle(wishBtn.getAttribute("data-wish"));
        toast(on ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد");
        return;
      }
      var quick = event.target.closest("[data-quick-add]");
      if (quick) {
        event.preventDefault();
        var result = T.cart.add(quick.getAttribute("data-quick-add"));
        toast(result.message, result.ok ? null : "error");
        if (result.ok) open("cartDrawer");
        return;
      }
      var motionToggle = event.target.closest("[data-motion-toggle]");
      if (motionToggle) {
        var off = document.documentElement.classList.toggle("motion-off");
        motionToggle.textContent = off ? "فعال‌کردن انیمیشن‌ها" : "توقف انیمیشن‌ها";
        toast(off ? "انیمیشن‌ها خاموش شد" : "انیمیشن‌ها روشن شد");
        return;
      }
      var nl = event.target.closest("[data-newsletter]");
      if (nl) { /* handled on submit */ }
    });

    document.addEventListener("submit", function (event) {
      var form = event.target.closest("[data-newsletter]");
      if (!form) return;
      event.preventDefault();
      var input = form.querySelector("input");
      var note = document.querySelector("[data-newsletter-note]");
      var value = input ? input.value.trim() : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        toast("یک ایمیل درست بنویس", "error");
        if (input) { input.setAttribute("aria-invalid", "true"); input.focus(); }
        return;
      }
      if (input) input.removeAttribute("aria-invalid");
      form.reset();
      if (note) note.textContent = "ثبت شد (نمایشی). کد TOPA10 را در سبد وارد کن تا ۱۰٪ تخفیف بگیری.";
      toast("عضویت نمایشی ثبت شد؛ ایمیلی ارسال نمی‌شود");
    });

    // mark the active nav item from the current page
    var page = document.body.getAttribute("data-page");
    $$("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === page) link.setAttribute("aria-current", "page");
    });
  }

  function init() {
    initAnnounce();
    initHeader();
    renderCart();
    bindCartDrawer();
    bindSearch();
    initReveal();
    initTilt();
    initParallax();
    initCountdown();
    bindGlobal();
    document.addEventListener("topa:change", renderCart);
    // keep tabs in sync (multi-tab cart)
    window.addEventListener("storage", function (event) {
      if (event.key === T.keys.cart) window.location.reload();
    });
    // re-assert aria-hidden on closed dialogs for ATs that ignore CSS visibility
    $$(".cart-drawer, .search, .mobile-nav").forEach(function (el) {
      if (!el.classList.contains("is-open")) el.setAttribute("aria-hidden", "true");
    });
  }

  window.TOPA_UI = { toast: toast, open: open, close: close, renderCart: renderCart, initReveal: initReveal, motionOK: motionOK };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
