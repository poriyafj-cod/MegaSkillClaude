<div class="announce" id="announce" hidden>
      <div class="announce__inner">
        <span>ارسال رایگان برای سفارش‌های بالای <b>۱٬۲۰۰٬۰۰۰ تومان</b></span>
        <span class="announce__code" aria-label="کد تخفیف">TOPA10</span>
        <span>۱۰٪ تخفیف اولین خرید</span>
        <button class="announce__close" type="button" id="announceClose" aria-label="بستن پیام">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" width="15" height="15" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
      </div>
    </div>

    <header class="site-header" id="siteHeader">
      <div class="container header__bar">
        <button class="icon-btn menu-toggle" type="button" data-open="mobileNav" aria-label="باز کردن منو" aria-controls="mobileNav" aria-expanded="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>
        </button>

        <a class="brand" href="index.html" aria-label="توپا، خانه">
          <span class="brand__mark" aria-hidden="true">T</span>
          <span class="brand__word"><span class="brand__lat">TOPA</span><span class="brand__fa">تاپ‌های دخترونه</span></span>
        </a>

        <nav class="nav" aria-label="ناوبری اصلی">
          <ul class="nav__list">
            <li><a class="nav__link" href="shop.html" data-nav="shop">فروشگاه</a></li>
            <li class="has-menu">
              <a class="nav__link" href="shop.html?tag=sale" data-nav="collections" aria-haspopup="true">کالکشن‌ها
                <svg class="nav__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
              </a>
              <div class="nav__panel">
                <a href="shop.html?tag=new"><span>تازه رسیده‌ها</span><span class="pill pill--new">جدید</span></a>
                <a href="shop.html?tag=sale"><span>تخفیف‌دارها</span><span class="pill pill--sale">Sale</span></a>
                <a href="shop.html?cat=tank">تانک تاپ</a>
                <a href="shop.html?cat=knit">کاردیگان و بافت</a>
                <a href="shop.html?cat=dressy">ست‌های مجلسی</a>
                <a href="shop.html?tag=set">ست سه‌تایی</a>
              </div>
            </li>
            <li><a class="nav__link" href="about.html" data-nav="about">داستان توپا</a></li>
            <li><a class="nav__link" href="contact.html" data-nav="contact">تماس و راهنما</a></li>
          </ul>
        </nav>

        <div class="header__tools">
          <button class="icon-btn" type="button" data-open="search" aria-label="جست‌وجو در محصول‌ها" aria-controls="searchOverlay" aria-expanded="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
          </button>
          <a class="icon-btn" href="wishlist.html" aria-label="علاقه‌مندی‌ها">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.4-7.5-9.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.7C19.5 15.6 12 20 12 20Z"/></svg>
            <span class="icon-btn__count" data-wish-count data-empty="true">۰</span>
          </a>
          <button class="icon-btn" type="button" data-open="cart" aria-label="سبد خرید" aria-controls="cartDrawer" aria-expanded="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1 11.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>
            <span class="icon-btn__count" data-cart-count data-empty="true">۰</span>
          </button>
        </div>
      </div>
    </header>

    <!-- mobile nav -->
    <div class="mobile-nav" id="mobileNav" aria-hidden="true">
      <div class="mobile-nav__scrim" data-close></div>
      <div class="mobile-nav__panel" role="dialog" aria-modal="true" aria-label="منوی موبایل">
        <div class="mobile-nav__head">
          <a class="brand" href="index.html">
            <span class="brand__mark" aria-hidden="true">T</span>
            <span class="brand__word"><span class="brand__lat">TOPA</span><span class="brand__fa">تاپ‌های دخترونه</span></span>
          </a>
          <button class="icon-btn" type="button" data-close aria-label="بستن منو">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
        </div>
        <ul class="mobile-nav__links">
          <li><a href="shop.html">همهٔ محصول‌ها <span>۷ مدل</span></a></li>
          <li><a href="shop.html?tag=new">تازه رسیده‌ها <span>New</span></a></li>
          <li><a href="shop.html?cat=tank">تانک تاپ <span>Tank</span></a></li>
          <li><a href="shop.html?cat=knit">کاردیگان و بافت <span>Knit</span></a></li>
          <li><a href="shop.html?cat=dressy">مجلسی <span>Occasion</span></a></li>
          <li><a href="shop.html?tag=sale">تخفیف‌دارها <span>Sale</span></a></li>
          <li><a href="about.html">داستان توپا <span>About</span></a></li>
          <li><a href="contact.html">تماس و راهنما <span>Help</span></a></li>
        </ul>
        <a class="btn btn--accent" href="shop.html?bundle=1">ست سه‌تایی با ۱۵٪ تخفیف</a>
        <p class="small muted">پشتیبانی: شنبه تا پنجشنبه، ۱۰ تا ۱۹</p>
      </div>
    </div>

    <!-- search -->
    <div class="search" id="searchOverlay" role="dialog" aria-modal="true" aria-labelledby="searchTitle" aria-hidden="true">
      <div class="search__panel">
        <h2 id="searchTitle" class="visually-hidden">جست‌وجو در محصول‌ها</h2>
        <div class="search__field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
          <label class="visually-hidden" for="searchInput">نام محصول، رنگ یا دسته</label>
          <input id="searchInput" type="search" placeholder="مثلاً تاپ بافت، ساتن، لیلاس…" autocomplete="off" enterkeyhint="search">
          <button class="icon-btn" type="button" data-close aria-label="بستن جست‌وجو">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
        </div>
        <div class="search__suggests" id="searchSuggest">
          <button class="chip" type="button" data-term="بافت">بافت</button>
          <button class="chip" type="button" data-term="ساتن">ساتن</button>
          <button class="chip" type="button" data-term="هودی">هودی</button>
          <button class="chip" type="button" data-term="ست">ست</button>
          <button class="chip" type="button" data-term="تخفیف">تخفیف‌دار</button>
        </div>
        <div class="search__results" id="searchResults" aria-live="polite"></div>
      </div>
    </div>

    <!-- cart -->
    <div class="cart-drawer" id="cartDrawer" aria-hidden="true">
      <div class="cart-drawer__scrim" data-close></div>
      <div class="cart-drawer__panel" role="dialog" aria-modal="true" aria-labelledby="cartTitle">
        <div class="cart-drawer__head">
          <h2 id="cartTitle">سبد خرید <small data-cart-label>خالی</small></h2>
          <button class="icon-btn" type="button" data-close aria-label="بستن سبد">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
        </div>
        <div class="ship-meter" data-ship-meter>
          <p><span data-ship-text>تا ارسال رایگان</span><b data-ship-left>۱٬۲۰۰٬۰۰۰ تومان</b></p>
          <div class="ship-meter__track"><span class="ship-meter__fill" data-ship-fill></span></div>
        </div>
        <div class="cart-drawer__body">
          <div class="cart-drawer__empty" data-cart-empty>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1 11.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>
            <p>سبد خالی است. از کالکشن جدید شروع کن.</p>
            <a class="btn btn--soft btn--sm" href="shop.html">دیدن محصول‌ها</a>
          </div>
          <ul class="cart-lines" data-cart-lines></ul>
        </div>
        <div class="cart-drawer__foot" data-cart-foot hidden>
          <div class="cart-benefit" data-cart-benefit hidden></div>
          <div class="cart-total"><span>جمع سبد</span><strong data-cart-total>۰ تومان</strong></div>
          <a class="btn btn--accent" href="cart.html">تکمیل سفارش</a>
          <p class="cart-drawer__note">این سایت دمو است؛ پرداخت آنلاین وصل نیست.</p>
        </div>
      </div>
    </div>

    <div class="toasts" id="toasts" role="status" aria-live="polite"></div>
