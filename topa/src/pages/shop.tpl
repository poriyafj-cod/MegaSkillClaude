    <a class="skip-link" href="#main">رفتن به محتوای اصلی</a>
    {{TOP}}

    <main id="main">
      <div class="page-head">
        <div class="container">
          <nav class="crumbs" aria-label="مسیر صفحه">
            <a href="index.html">خانه</a>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>
            <span aria-current="page">فروشگاه</span>
          </nav>
          <div class="page-head__row">
            <div>
              <h1>کراپ‌تاپ‌ها، همه در یک جا</h1>
              <p>از تانک بافت روزمره تا کرست ساتن مجلسی. همه با سایز مشخص، جنس دقیق و موجودی واقعی. برای دیدن سریع‌تر، از فیلتر دسته استفاده کن.</p>
            </div>
            <p class="page-head__count"><b data-result-count>{{COUNT}}</b> محصول موجود</p>
          </div>
        </div>
      </div>

      <div class="shop-bar">
        <div class="container shop-bar__inner">
          <div class="chips-scroll" id="filterChips" role="group" aria-label="فیلتر دسته">{{CHIPS}}</div>
          <div class="shop-bar__spacer"></div>
          <div class="select-wrap">
            <label class="visually-hidden" for="sortSelect">مرتب‌سازی</label>
            <select id="sortSelect">
              <option value="popular">پرفروش‌ترین</option>
              <option value="new">جدیدترین</option>
              <option value="price-asc">ارزان‌ترین</option>
              <option value="price-desc">گران‌ترین</option>
            </select>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </div>
        </div>
      </div>

      <div class="container">
        <div class="shop-grid-wrap">
          <p class="visually-hidden" id="resultStatus" role="status" aria-live="polite">۷ محصول نمایش داده شد</p>
          <div id="shopGrid">{{GRID}}</div>
          <div class="empty-state" id="shopEmpty" hidden>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M8.5 11h5"/></svg>
            <h2>در این دسته فعلاً محصولی نیست</h2>
            <p>فیلتر را پاک کن یا از میان همهٔ محصول‌ها انتخاب کن؛ سبد و علاقه‌مندی‌هایت دست نمی‌خورد.</p>
            <button class="btn btn--accent" type="button" data-clear-filters>پاک‌کردن فیلتر و دیدن همه</button>
          </div>
        </div>

        <div class="shop-note">
          <div>
            <h2>چطور سایز درست را انتخاب کنم؟</h2>
            <p>دور سینه را با متر پارچه‌ای، در حالی که نفس عادی می‌کشی اندازه بگیر و با جدول هر محصول مقایسه کن. تاپ‌های بافت ریب ۲ تا ۳ سانتی‌متر کشسانی دارند؛ ساتن و کرست کشسانی کمتری دارند، پس اگر بین دو سایز هستی برای آن‌ها سایز بزرگ‌تر را انتخاب کن.</p>
            <p class="mt-2"><a class="link-arrow" href="contact.html">سؤالی داری؟ بپرس
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>
            </a></p>
          </div>
          <div class="faq">
            <details name="shop-faq" open>
              <summary>ارسال چند روز طول می‌کشد؟</summary>
              <div>تهران ۲۴ تا ۴۸ ساعت و شهرستان ۳ تا ۵ روز کاری. سفارش‌های بالای ۱٬۲۰۰٬۰۰۰ تومان ارسال رایگان دارند.</div>
            </details>
            <details name="shop-faq">
              <summary>اگر سایز نخورد چه کنم؟</summary>
              <div>تا ۷ روز تعویض سایز داریم، به شرطی که برچسب نخورده و لباس شسته نشده باشد. جزئیات در صفحهٔ <a href="returns.html">تعویض و مرجوعی</a>.</div>
            </details>
            <details name="shop-faq">
              <summary>کد تخفیف ست چطور فعال می‌شود؟</summary>
              <div>اگر سه قطعه یا بیشتر در سبد باشد، ۱۵٪ تخفیف خودکار اعمال می‌شود. کد TOPA10 (۱۰٪) با تخفیف ست جمع نمی‌شود.</div>
            </details>
          </div>
        </div>
      </div>
    </main>

    {{FOOTER}}
