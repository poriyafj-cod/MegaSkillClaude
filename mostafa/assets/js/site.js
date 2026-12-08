/**
 * MOSTAFA — shared UI: header/footer chrome, mobile menu, reveal, toast,
 * 3D tilt, coverflow and the booking form. Vanilla, no dependencies.
 */
import { createStage } from "./3d.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const NAV = [
  { href: "/", label: "خانه", en: "HOME" },
  { href: "/portfolio", label: "پورتفولیو", en: "WORK" },
  { href: "/about", label: "دربارهٔ مصطفی", en: "ABOUT" },
  { href: "/contact", label: "رزرو", en: "BOOK" },
];

const CONTACT = {
  email: "booking@mostafa.studio",
  instagram: "instagram.com/mostafa.portrait",
  city: "ایروان — قابل سفر",
  hours: "شنبه تا پنجشنبه · ۱۰ تا ۲۰",
};

const PAGES = [
  { href: "/shipping", label: "شرایط و رزرو" },
  { href: "/returns", label: "لغو و تعویق" },
  { href: "/privacy", label: "حریم خصوصی" },
  { href: "/terms", label: "قواعد همکاری" },
];

/* ------------------------------------------------------------------ chrome */

function activeFor(path) {
  const clean = path.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  return (href) => href === clean;
}

function mountChrome() {
  const isActive = activeFor(location.pathname);

  const header = document.createElement("header");
  header.className = "header";
  header.innerHTML = `
    <div class="container header__inner">
      <a class="brand" href="/" aria-label="مصطفی — صفحهٔ اصلی">
        <span class="brand__mark" aria-hidden="true">م</span>
        <span class="brand__text">
          <span class="brand__name">مصطفی</span>
          <span class="brand__sub">MODEL · PORTRAIT</span>
        </span>
      </a>
      <nav class="nav" aria-label="ناوبری اصلی">
        ${NAV.map((item) => `<a href="${item.href}" ${isActive(item.href) ? 'class="is-active" aria-current="page"' : ""}>${item.label}</a>`).join("")}
      </nav>
      <div class="header__actions">
        <a class="btn btn--primary header__cta" href="/contact">رزرو عکاسی</a>
        <button class="icon-btn" type="button" data-menu-open aria-label="باز کردن منو" aria-expanded="false" aria-controls="mobile-menu">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M2 5h14M2 9h14M2 13h9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </div>
  `;

  const menu = document.createElement("div");
  menu.className = "menu";
  menu.id = "mobile-menu";
  menu.setAttribute("aria-hidden", "true");
  menu.innerHTML = `
    <div class="menu__scrim" data-menu-close></div>
    <div class="menu__panel" role="dialog" aria-modal="true" aria-label="منوی موبایل">
      <div class="header__inner" style="min-height:auto;padding-block:6px 14px">
        <span class="latin">MENU</span>
        <button class="icon-btn" type="button" data-menu-close aria-label="بستن منو">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
        </button>
      </div>
      ${NAV.map((item) => `<a class="menu__link" href="${item.href}"><span>${item.label}</span><span>${item.en}</span></a>`).join("")}
      <div class="menu__foot">
        <a class="btn btn--primary" href="/contact">رزرو عکاسی</a>
        <span>${CONTACT.city} · ${CONTACT.email}</span>
      </div>
    </div>
  `;

  const footer = document.createElement("footer");
  footer.className = "footer";
  footer.innerHTML = `
    <div class="container">
      <div class="footer__grid">
        <div>
          <a class="brand" href="/">
            <span class="brand__mark" aria-hidden="true">م</span>
            <span class="brand__text">
              <span class="brand__name">مصطفی</span>
              <span class="brand__sub">MODEL · PORTRAIT</span>
            </span>
          </a>
          <p class="lead" style="margin-top:14px;font-size:.92rem;max-width:34ch">
            پورتفولیوی شخصی؛ عکاسی پرتره و ادیتوریال با نور کم، فریم سینمایی و رنگ سیاه‌وسفید.
          </p>
          <div class="hero__meta" style="margin-top:16px">
            <span class="chip">${CONTACT.city}</span>
            <span class="chip chip--accent">پذیرش رزرو</span>
          </div>
        </div>
        <div>
          <h4>صفحه‌ها</h4>
          <ul class="footer__list">
            ${NAV.map((item) => `<li><a href="${item.href}">${item.label}</a></li>`).join("")}
          </ul>
        </div>
        <div>
          <h4>هماهنگی و شرایط</h4>
          <ul class="footer__list">
            ${PAGES.map((item) => `<li><a href="${item.href}">${item.label}</a></li>`).join("")}
          </ul>
          <h4 style="margin-top:22px">تماس</h4>
          <ul class="footer__list">
            <li>${CONTACT.email}</li>
            <li>${CONTACT.instagram}</li>
            <li>${CONTACT.hours}</li>
          </ul>
        </div>
      </div>
      <div class="footer__bottom">
        <span>© <span class="num">۱۴۰۵</span> مصطفی — همهٔ عکس‌ها نمونهٔ پورتفولیو هستند.</span>
        <span class="latin">MODEL · PORTRAIT · EDITORIAL</span>
      </div>
    </div>
  `;

  const progress = document.createElement("div");
  progress.className = "progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = '<div class="progress__bar"></div>';

  document.body.prepend(header, progress);
  document.body.append(footer, menu);

  // scroll state
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const bar = $(".progress__bar", progress);
    if (bar) bar.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // menu
  let lastFocus = null;
  const openMenu = (event) => {
    lastFocus = document.activeElement;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    if (event?.currentTarget) event.currentTarget.setAttribute("aria-expanded", "true");
    const first = $("button, a", menu);
    if (first) first.focus();
  };
  const closeMenu = () => {
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    const trigger = $("[data-menu-open]");
    if (trigger) {
      trigger.setAttribute("aria-expanded", "false");
      if (lastFocus === trigger) trigger.focus();
    }
  };
  $$("[data-menu-open]").forEach((btn) => btn.addEventListener("click", openMenu));
  $$("[data-menu-close]").forEach((btn) => btn.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) closeMenu();
  });
}

/* ------------------------------------------------------------------- toast */

export function toast(message) {
  let host = $(".toast");
  if (!host) {
    host = document.createElement("div");
    host.className = "toast";
    host.setAttribute("role", "status");
    host.setAttribute("aria-live", "polite");
    host.innerHTML = '<div class="toast__inner"></div>';
    document.body.append(host);
  }
  $(".toast__inner", host).textContent = message;
  host.classList.add("is-visible");
  clearTimeout(host._timer);
  host._timer = setTimeout(() => host.classList.remove("is-visible"), 3200);
}

/* ------------------------------------------------------------------ reveal */

function mountReveal() {
  const targets = $$("[data-reveal]");
  if (!targets.length) return;
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    targets.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const delay = Number(entry.target.dataset.revealDelay || 0);
      setTimeout(() => entry.target.classList.add("is-in"), delay);
      io.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
  targets.forEach((el) => io.observe(el));
}

/* -------------------------------------------------------------- hero stage */

function mountHero() {
  const canvas = $("#stage-canvas");
  if (canvas) {
    try {
      const stage = createStage(canvas);
      if (!stage) canvas.remove();
    } catch {
      canvas.remove();
    }
  }

  const card = $("[data-tilt]");
  if (!card) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(hover: none)").matches) return;

  const MAX = 9;
  let frame = 0;
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      card.style.setProperty("--ry", `${(px * MAX * 2).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${(-py * MAX * 2).toFixed(2)}deg`);
    });
  });
  card.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    card.style.setProperty("--ry", "0deg");
    card.style.setProperty("--rx", "0deg");
  });
}

/* --------------------------------------------------------------- coverflow */

function mountCoverflow() {
  const root = $("[data-coverflow]");
  if (!root) return;

  const stage = $(".coverflow__stage", root);
  const faces = $$(".cf-face", root).sort((a, b) => Number(a.dataset.index) - Number(b.dataset.index));
  const dots = $$(".cf-dot", root);
  const prev = $("[data-cf-prev]", root);
  const next = $("[data-cf-next]", root);
  if (!stage || faces.length < 2) {
    root.classList.add("is-static");
    return;
  }

  const count = faces.length;
  let active = Math.min(2, count - 1);

  function layout() {
    const narrow = window.innerWidth < 640;
    const faceWidth = faces[0].getBoundingClientRect().width || 240;
    const spacing = faceWidth * (narrow ? 0.4 : 0.54);
    const depth = faceWidth * 0.34;
    const swing = narrow ? 26 : 34;
    const visible = narrow ? 2 : 3;

    faces.forEach((face) => {
      const offset = Number(face.dataset.index) - active;
      const clamped = Math.max(-visible, Math.min(visible, offset));
      const far = Math.abs(offset) > visible;
      face.style.setProperty("--face-rot", `${clamped * -swing}deg`);
      face.style.setProperty("--face-z", `${Math.abs(clamped) * -depth}px`);
      // RTL: cards fan to both sides, the farther ones sit further back
      face.style.setProperty("--face-x", `${clamped * spacing}px`);
      face.style.zIndex = String(20 - Math.abs(clamped));
      face.classList.toggle("is-front", offset === 0);
      face.classList.toggle("is-hidden", far);
      face.setAttribute("aria-current", offset === 0 ? "true" : "false");
      face.setAttribute("aria-hidden", far ? "true" : "false");
      face.tabIndex = offset === 0 ? 0 : -1;
    });
    dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === active);
      dot.setAttribute("aria-current", index === active ? "true" : "false");
    });
  }

  function go(index) {
    active = (index + count) % count;
    layout();
  }

  prev?.addEventListener("click", () => go(active - 1));
  next?.addEventListener("click", () => go(active + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => go(index)));
  faces.forEach((face) => {
    face.addEventListener("click", () => go(Number(face.dataset.index)));
    face.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        go(Number(face.dataset.index));
      }
    });
  });

  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") go(active + 1);
    if (event.key === "ArrowRight") go(active - 1);
  });

  // swipe (touch) + wheel-drag (desktop) support
  let startX = null;
  let moved = false;
  root.addEventListener("pointerdown", (event) => {
    startX = event.clientX;
    moved = false;
  });
  root.addEventListener("pointerup", (event) => {
    if (startX === null) return;
    const delta = event.clientX - startX;
    startX = null;
    if (Math.abs(delta) > 46) {
      moved = true;
      // RTL: dragging left moves forward
      if (delta < 0) go(active + 1);
      else go(active - 1);
    }
  });
  root.addEventListener("click", (event) => {
    if (moved) {
      event.preventDefault();
      event.stopPropagation();
      moved = false;
    }
  }, true);

  root.tabIndex = 0;
  layout();
  window.addEventListener("resize", layout);
}

/* ------------------------------------------------------------------- form */

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
export const faNum = value => String(value).replace(/\d/g, d => FA_DIGITS[Number(d)]);

function mountForm() {
  const form = $("[data-booking-form]");
  if (!form) return;

  const status = $("[data-form-status]", form);
  const endpoint = form.dataset.endpoint || "";

  const setError = (name, message) => {
    const target = form.querySelector(`[data-error-for="${name}"]`);
    if (target) target.textContent = message || "";
    const field = form.querySelector(`[name="${name}"]`);
    if (field) field.setAttribute("aria-invalid", message ? "true" : "false");
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const type = String(data.get("type") || "").trim();
    let ok = true;

    if (name.length < 2) { setError("name", "اسم یا نام هنری را وارد کنید."); ok = false; } else setError("name", "");
    if (!/^[+0-9۰-۹\s()-]{8,}$/.test(phone)) { setError("phone", "شماره یا آیدی تماس معتبر نیست."); ok = false; } else setError("phone", "");
    if (!type) { setError("type", "یکی از نوع‌های جلسه را انتخاب کنید."); ok = false; } else setError("type", "");

    if (!ok) {
      if (status) status.textContent = "فرم کامل نیست؛ موارد مشخص‌شده را اصلاح کنید.";
      return;
    }

    const button = $('button[type="submit"]', form);
    button?.setAttribute("disabled", "true");
    if (status) status.textContent = "در حال ارسال…";

    try {
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(Object.fromEntries(data.entries())),
        });
        if (!response.ok) throw new Error("bad status");
        form.reset();
        if (status) status.textContent = "درخواست ثبت شد؛ پاسخ تا ۲۴ ساعت.";
        toast("درخواست شما ثبت شد ✦");
      } else {
        // no endpoint configured: hand the request to the visitor's mail client, honestly
        const subject = encodeURIComponent(`درخواست رزرو — ${name}`);
        const body = encodeURIComponent(
          `نام: ${name}\nتماس: ${phone}\nنوع جلسه: ${type}\nتاریخ پیشنهادی: ${data.get("date") || "—"}\nتوضیح: ${data.get("note") || "—"}`
        );
        window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
        if (status) status.textContent = "ایمیل شما باز شد؛ اگر باز نشد، مستقیم به booking@mostafa.studio بنویسید.";
        toast("فرم آمادهٔ ارسال با ایمیل شد");
      }
    } catch {
      if (status) {
        status.textContent = "ارسال خودکار انجام نشد. لطفاً مستقیم به booking@mostafa.studio بنویسید.";
      }
      toast("ارسال خودکار ناموفق بود");
    } finally {
      button?.removeAttribute("disabled");
    }
  });
}

/* ------------------------------------------------------------------- boot */

function boot() {
  mountChrome();
  mountReveal();
  mountHero();
  mountCoverflow();
  mountForm();
  const year = $("[data-year]");
  if (year) year.textContent = faNum(1405);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
