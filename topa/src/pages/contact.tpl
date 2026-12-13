    <a class="skip-link" href="#main">رفتن به محتوای اصلی</a>
    {{TOP}}

    <main id="main">
      <div class="page-head">
        <div class="container">
          <nav class="crumbs" aria-label="مسیر صفحه">
            <a href="index.html">خانه</a>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>
            <span aria-current="page">تماس و راهنما</span>
          </nav>
          <div class="page-head__row">
            <div>
              <h1>یک آدم واقعی جواب می‌دهد</h1>
              <p>برای سؤال سایز، پیگیری سفارش یا تعویض، از هر کانالی که راحت‌تری پیام بده. میانگین پاسخ‌دهی زیر دو ساعت در ساعات کاری است.</p>
            </div>
          </div>
        </div>
      </div>

      <div class="container contact-grid">
        <div class="contact-card">
          <div class="contact-channel">
            <span class="contact-channel__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M7 4.5h3l1.5 4-2 1.5a10 10 0 0 0 4.5 4.5l1.5-2 4 1.5v3A2.5 2.5 0 0 1 17 20C10.4 19.6 4.4 13.6 4 7A2.5 2.5 0 0 1 7 4.5Z"/></svg></span>
            <div><b>تلفن و واتس‌اپ</b><a href="tel:+989123456789">۰۹۱۲ ۳۴۵ ۶۷۸۹</a><small>شنبه تا پنجشنبه، ۱۰ تا ۱۹</small></div>
          </div>
          <div class="contact-channel">
            <span class="contact-channel__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></span>
            <div><b>ایمیل</b><a href="mailto:hello@topa.shop">hello@topa.shop</a><small>پاسخ در همان روز کاری</small></div>
          </div>
          <div class="contact-channel">
            <span class="contact-channel__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.8 7.3h.01"/></svg></span>
            <div><b>اینستاگرام</b><a href="https://instagram.com/topa.shop" target="_blank" rel="noopener noreferrer">@topa.shop</a><small>دایرکت و استوری سؤال سایز</small></div>
          </div>
          <div class="contact-channel">
            <span class="contact-channel__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 1 0-13 0c0 5 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.4"/></svg></span>
            <div><b>نشانی (نمونه)</b><span>تهران، خیابان ولیعصر، کوچهٔ نمونه، پلاک ۱۲</span><small>فقط با هماهنگی قبلی</small></div>
          </div>
          <div class="notice">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/></svg>
            <span>این صفحه بخشی از یک سایت نمونه است؛ فرم برای نمایش اعتبارسنجی و حالت ارسال ساخته شده و پیام واقعی ارسال نمی‌کند. برای پیام واقعی از ایمیل استفاده کن.</span>
          </div>
        </div>

        <div class="contact-card">
          <h2 style="font-size:1.25rem">فرم پیام</h2>
          <form class="form-stack" id="contactForm" novalidate>
            <div class="form-grid">
              <div class="field">
                <label for="cName">نام</label>
                <input id="cName" name="name" type="text" autocomplete="name" required minlength="2" aria-describedby="cNameErr">
                <span class="field__error" id="cNameErr"></span>
              </div>
              <div class="field">
                <label for="cPhone">شماره تماس یا ایمیل</label>
                <input id="cPhone" name="phone" type="text" inputmode="tel" autocomplete="tel" required aria-describedby="cPhoneErr">
                <span class="field__error" id="cPhoneErr"></span>
              </div>
              <div class="field col-2">
                <label for="cTopic">موضوع</label>
                <select id="cTopic" name="topic">
                  <option value="size">سؤال سایز و اندازه</option>
                  <option value="order">پیگیری سفارش</option>
                  <option value="return">تعویض یا مرجوعی</option>
                  <option value="wholesale">خرید عمده</option>
                  <option value="other">موضوع دیگر</option>
                </select>
              </div>
              <div class="field col-2">
                <label for="cMsg">پیام</label>
                <textarea id="cMsg" name="message" rows="5" required minlength="10" aria-describedby="cMsgErr"></textarea>
                <span class="field__error" id="cMsgErr"></span>
              </div>
            </div>
            <button class="btn btn--accent" type="submit">ارسال پیام</button>
            <p class="field__hint" id="formStatus" role="status" aria-live="polite"></p>
          </form>
        </div>
      </div>

      <div class="container">
        <section class="section section--tight" aria-labelledby="faqTitle">
          <div class="section-head">
            <span class="eyebrow">پرسش‌های متداول</span>
            <h2 id="faqTitle">سؤال‌های پرتکرار</h2>
          </div>
          <div class="faq">
            <details name="contact-faq" open>
              <summary>سایزبندی توپا چطور است؟</summary>
              <div>همهٔ تاپ‌ها در سایزهای XS تا L و بر اساس دور سینه و قد کراپ دوخته شده‌اند. جدول اندازه در صفحهٔ هر محصول و در «راهنمای سایز» بالای فروشگاه هست. اگر بین دو سایز هستی، سایز بزرگ‌تر را بگیر.</div>
            </details>
            <details name="contact-faq">
              <summary>هزینه و زمان ارسال چقدر است؟</summary>
              <div>ارسال تهران ۲۴ تا ۴۸ ساعت و شهرستان ۳ تا ۵ روز کاری است. هزینهٔ ارسال ۵۹٬۰۰۰ تومان و برای سفارش‌های بالای ۱٬۲۰۰٬۰۰۰ تومان رایگان است.</div>
            </details>
            <details name="contact-faq">
              <summary>می‌توانم تعویض یا مرجوع کنم؟</summary>
              <div>تا ۷ روز پس از تحویل، اگر برچسب نخورده و شسته‌نشده باشد، تعویض سایز یا مرجوعی انجام می‌شود. هزینهٔ ارسال مرجوعی با مشتری است مگر ایراد تولیدی باشد. جزئیات در صفحهٔ <a href="returns.html">تعویض و مرجوعی</a>.</div>
            </details>
            <details name="contact-faq">
              <summary>پرداخت آنلاین دارید؟</summary>
              <div>این سایت یک نمونهٔ طراحی است و درگاه پرداخت به آن وصل نیست. سفارش ثبت‌شده فقط در همین مرورگر ذخیره می‌شود.</div>
            </details>
            <details name="contact-faq">
              <summary>کد تخفیف چطور کار می‌کند؟</summary>
              <div>کد TOPA10 ده درصد تخفیف روی جمع کالاهاست. اگر سه قطعه یا بیشتر در سبد داشته باشی، تخفیف خودکار ست (۱۵٪) جایگزین کد می‌شود و این دو با هم جمع نمی‌شوند.</div>
            </details>
          </div>
        </section>
      </div>
    </main>

    {{FOOTER}}
