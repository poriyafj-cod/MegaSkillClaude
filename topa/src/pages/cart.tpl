    <a class="skip-link" href="#main">رفتن به محتوای اصلی</a>
    {{TOP}}

    <main id="main">
      <div class="page-head">
        <div class="container">
          <nav class="crumbs" aria-label="مسیر صفحه">
            <a href="index.html">خانه</a>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>
            <a href="shop.html">فروشگاه</a>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>
            <span aria-current="page">سبد خرید</span>
          </nav>
          <div class="page-head__row">
            <div>
              <h1>سبد و تکمیل سفارش</h1>
              <p>موجودی و قیمت‌ها از همان فایل محصولات خوانده می‌شوند. سفارش فقط در این مرورگر ثبت می‌شود.</p>
            </div>
          </div>
        </div>
      </div>

      <div class="container">
        <ol class="steps" id="checkoutSteps">
          <li aria-current="step">سبد</li>
          <li class="steps__sep" aria-hidden="true"></li>
          <li>اطلاعات ارسال</li>
          <li class="steps__sep" aria-hidden="true"></li>
          <li>تأیید نهایی</li>
        </ol>
      </div>

      <div class="container cart-layout" id="cartLayout">
        <div>
          <div id="emptyCart" class="empty-state" hidden>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M6 8h12l1 11.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>
            <h2>سبد هنوز خالی است</h2>
            <p>سه تاپ پاستلی را ببین؛ با ست سه‌تایی، ۱۵٪ تخفیف خودکار می‌گیری.</p>
            <a class="btn btn--accent" href="shop.html">شروع خرید</a>
          </div>

          <div id="cartContent">
            <div class="panel" id="cartLinesPanel">
              <h2>محصول‌های سبد</h2>
              <div class="cart-table" id="cartTable"></div>
              <form class="coupon" id="couponForm" novalidate>
                <label class="visually-hidden" for="couponInput">کد تخفیف</label>
                <input id="couponInput" name="coupon" type="text" placeholder="TOPA10" autocomplete="off" spellcheck="false">
                <button class="btn btn--ghost" type="submit">اعمال کد</button>
                <p class="coupon__state" id="couponState" role="status" aria-live="polite"></p>
              </form>
            </div>

            <div class="panel mt-3" id="shipPanel">
              <h2>اطلاعات ارسال</h2>
              <form class="form-stack" id="checkoutForm" novalidate>
                <div class="form-grid">
                  <div class="field">
                    <label for="sName">نام و نام خانوادگی</label>
                    <input id="sName" name="name" type="text" autocomplete="name" required aria-describedby="sNameErr">
                    <span class="field__error" id="sNameErr"></span>
                  </div>
                  <div class="field">
                    <label for="sPhone">شمارهٔ تماس</label>
                    <input id="sPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="۰۹۱۲…" required aria-describedby="sPhoneErr">
                    <span class="field__error" id="sPhoneErr"></span>
                  </div>
                  <div class="field">
                    <label for="sCity">شهر</label>
                    <input id="sCity" name="city" type="text" autocomplete="address-level2" required aria-describedby="sCityErr">
                    <span class="field__error" id="sCityErr"></span>
                  </div>
                  <div class="field">
                    <label for="sPostal">کد پستی <span class="field__hint">(اختیاری)</span></label>
                    <input id="sPostal" name="postal" type="text" inputmode="numeric" autocomplete="postal-code">
                  </div>
                  <div class="field col-2">
                    <label for="sAddress">نشانی کامل</label>
                    <textarea id="sAddress" name="address" rows="3" autocomplete="street-address" required aria-describedby="sAddressErr"></textarea>
                    <span class="field__error" id="sAddressErr"></span>
                  </div>
                </div>
                <fieldset class="pay-options" style="border:0;padding:0;margin:0">
                  <legend class="small muted" style="margin-bottom:8px">روش پرداخت</legend>
                  <label class="pay-option"><input type="radio" name="pay" value="cod" checked><span><b>پرداخت در محل</b><small>هنگام تحویل، نقدی یا کارت‌خوان پیک.</small></span></label>
                  <label class="pay-option"><input type="radio" name="pay" value="transfer"><span><b>کارت به کارت</b><small>شمارهٔ کارت بعد از ثبت سفارش پیامک می‌شود.</small></span></label>
                </fieldset>
                <button class="btn btn--accent btn--lg mt-2" type="submit">ثبت سفارش</button>
                <p class="field__hint" id="checkoutStatus" role="status" aria-live="polite"></p>
              </form>
            </div>
          </div>

          <div id="orderSuccess" class="panel success" hidden>
            <span class="success__seal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg></span>
            <h2>سفارش ثبت شد</h2>
            <p>این یک سفارش نمایشی است و به هیچ سروری فرستاده نشد. شمارهٔ پیگیری آن را پایین نگه دار.</p>
            <span class="success__code" id="orderCode">TOPA-0000</span>
            <p class="small muted">برای پیگیری واقعی در نسخهٔ فروشگاه، با پشتیبانی تماس بگیر.</p>
            <a class="btn btn--ghost" href="shop.html">ادامهٔ خرید</a>
          </div>
        </div>

        <aside class="summary panel" aria-labelledby="sumTitle">
          <h2 id="sumTitle">خلاصهٔ سفارش</h2>
          <div class="sum-row"><span>جمع کالاها</span><b id="sumItems">۰ تومان</b></div>
          <div class="sum-row"><span>تخفیف ست (۳ قطعه)</span><b id="sumBundle">۰ تومان</b></div>
          <div class="sum-row" id="sumCouponRow" hidden><span>کد تخفیف</span><b id="sumCoupon">۰ تومان</b></div>
          <div class="sum-row"><span>هزینهٔ ارسال</span><b id="sumShip">۰ تومان</b></div>
          <div class="sum-row sum-row--save" id="sumFreeRow" hidden><span>ارسال رایگان فعال شد</span><b>−۵۹٬۰۰۰ تومان</b></div>
          <div class="sum-row sum-row--total"><span>مبلغ قابل پرداخت</span><b id="sumTotal">۰ تومان</b></div>
          <p class="summary__note" id="sumNotice">با ۳ قطعه، ۱۵٪ تخفیف ست خودکار اعمال می‌شود.</p>
          <p class="summary__note">درگاه پرداخت واقعی وصل نیست؛ سفارش نمایشی است.</p>
        </aside>
      </div>
    </main>

    {{FOOTER}}
