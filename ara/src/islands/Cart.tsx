import { useEffect, useReducer, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as cart from '../lib/cart';
import { bySlug, site } from '../lib/data';
import { fa, money } from '../lib/fa';
import { onEscape, qsa, toast, trapFocus } from '../lib/ui';

function Lines() {
  const items = cart.getItems();
  return (
    <>
      {items.map((i, idx) => {
        const p = bySlug(i.slug);
        if (!p) return null;
        return (
          <div className="cart-line" key={`${i.slug}-${i.color}-${i.size}`}>
            <img src={`/img/products/${i.slug}-480.webp`} alt={p.alt} width="64" height="80" loading="lazy" />
            <div>
              <div className="cl-name">{p.name}</div>
              <div className="cl-variant">
                {i.color} · سایز {i.size}
              </div>
              <div className="qty-box" aria-label="تعداد">
                <button type="button" onClick={() => cart.setQty(idx, i.qty + 1)} aria-label="افزایش تعداد">
                  +
                </button>
                <span aria-hidden="true">{fa(i.qty)}</span>
                <button type="button" onClick={() => cart.setQty(idx, i.qty - 1)} aria-label="کاهش تعداد">
                  −
                </button>
              </div>
            </div>
            <div>
              <div className="cl-price">{money(p.price * i.qty)}</div>
              <button type="button" className="cl-remove" onClick={() => cart.remove(idx)}>
                حذف
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
}

function App() {
  const bump = useReducer((x) => x + 1, 0)[1];
  const [open, setOpen] = useState(false);
  const [couponInput, setCouponInput] = useState(cart.getCoupon());
  const [couponMsg, setCouponMsg] = useState('');
  const drawerRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<Element | null>(null);

  useEffect(() => cart.subscribe(() => bump()), []);

  // header badge (static markup outside React)
  useEffect(() => {
    const sync = () => {
      const t = cart.totals();
      qsa<HTMLElement>('[data-cart-count]').forEach((el) => {
        el.textContent = fa(t.count);
        el.hidden = t.count === 0;
      });
    };
    sync();
    return cart.subscribe(sync);
  }, []);

  // open triggers
  useEffect(() => {
    const onClick = (e: Event) => {
      const t = e.target as Element | null;
      if (t?.closest?.('[data-cart-open]')) {
        openerRef.current = t.closest('[data-cart-open]');
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    document.addEventListener('click', onClick);
    document.addEventListener('ara:cart-open', onOpen);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('ara:cart-open', onOpen);
    };
  }, []);

  // escape + focus trap + scroll lock
  useEffect(() => {
    if (!open) return;
    const offEsc = onEscape(() => setOpen(false));
    const offTrap = drawerRef.current ? trapFocus(drawerRef.current, true) : () => {};
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    (window as unknown as { araScroll?: { stop(): void } }).araScroll?.stop();
    closeRef.current?.focus();
    return () => {
      offEsc();
      offTrap();
      document.body.style.overflow = prevOverflow;
      (window as unknown as { araScroll?: { start(): void } }).araScroll?.start();
      openerRef.current?.dispatchEvent(new Event('focusin', { bubbles: true }));
      if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
    };
  }, [open]);

  const t = cart.totals();
  const freePct = Math.min(100, Math.round((t.afterCoupon / site.commerce.freeShipThreshold) * 100));

  const applyCoupon = () => {
    const ok = cart.setCoupon(couponInput);
    setCouponMsg(ok ? `کد ${site.commerce.couponCode} اعمال شد (${site.commerce.couponPercent}٪).` : 'کد معتبر نیست.');
    if (!ok) setCouponInput('');
    toast(ok ? 'کد تخفیف اعمال شد' : 'کد معتبر نیست');
  };

  return (
    <>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside
        ref={drawerRef}
        className={`cart-drawer${open ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="cd-head">
          <h2>
            سبد خرید {t.count > 0 && <span className="tag-sample">{fa(t.count)} قلم</span>}
          </h2>
          <button ref={closeRef} type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="بستن سبد">
            <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="cd-body">
          {t.count === 0 ? (
            <div className="empty-cart">
              <h3>سبد خالی است</h3>
              <p>از یکی از پیشنهادهای واقعی زیر شروع کن:</p>
              <div className="empty-suggest">
                {['crop-nimesh-ab', 'tank-bnd-barik', 'tee-sade-pobhe'].map((slug) => {
                  const p = bySlug(slug);
                  if (!p) return null;
                  return (
                    <a href={`product.html?p=${slug}`} key={slug}>
                      <span>{p.name}</span>
                      <span>{money(p.price)}</span>
                    </a>
                  );
                })}
              </div>
              <p style={{ marginTop: 16 }}>
                <a href="shop.html">شروع خرید از فروشگاه →</a>
              </p>
            </div>
          ) : (
            <Lines />
          )}
        </div>

        {t.count > 0 && (
          <div className="cd-foot">
            <div className="progress-row">
              <span>
                {t.freeGap > 0
                  ? `${money(t.freeGap)} تا ارسال رایگان`
                  : 'ارسال رایگان فعال شد ✓'}
              </span>
              <span className={`p-bar${t.freeGap === 0 ? ' is-free' : ''}`} aria-hidden="true">
                <i style={{ width: `${freePct}%` }} />
              </span>
            </div>
            <div className="progress-row">
              <span>
                {t.nextTier
                  ? `${fa(t.nextTier.need)} قلم دیگر تا ${fa(t.nextTier.pct)}٪ تخفیف پله‌ای`
                  : `بیشترین پلهٔ تخفیف (${fa(t.tierPct)}٪) اعمال شد`}
              </span>
              <span className="p-bar" aria-hidden="true">
                <i style={{ width: `${t.tierPct * 10}%` }} />
              </span>
            </div>
            <div className="coupon-row">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder={`کد تخفیف (${site.commerce.couponCode})`}
                aria-label="کد تخفیف"
              />
              <button type="button" onClick={applyCoupon}>
                اعمال
              </button>
            </div>
            {couponMsg && <p className="coupon-note">{couponMsg}</p>}
            <div className="cd-totals">
              <div className="t-row">
                <span>جمع کالا</span>
                <b>{money(t.subtotal)}</b>
              </div>
              {t.tierOff > 0 && (
                <div className="t-row">
                  <span>تخفیف پله‌ای ({fa(t.tierPct)}٪)</span>
                  <b>−{money(t.tierOff)}</b>
                </div>
              )}
              {t.couponOff > 0 && (
                <div className="t-row">
                  <span>کد {site.commerce.couponCode}</span>
                  <b>−{money(t.couponOff)}</b>
                </div>
              )}
              <div className={`t-row${t.shipping === 0 ? ' is-free' : ''}`}>
                <span>ارسال</span>
                <b>{t.shipping === 0 ? 'رایگان' : money(t.shipping)}</b>
              </div>
              <div className="t-row is-total">
                <span>قابل پرداخت</span>
                <b>{money(t.total)}</b>
              </div>
            </div>
            <a className="btn btn-primary btn-block" href="contact.html#order" onClick={() => setOpen(false)}>
              ثبت سفارش (تماس/تلگرام)
            </a>
            <p className="coupon-note">
              پرداخت کارت به کارت پس از تأیید تلفنی؛ بدون درگاه آنلاین. تخفیف‌ها روی مبلغ کالا و ارسال رایگان
              بر اساس مبلغ بعد از تخفیف.
            </p>
          </div>
        )}
        <p className="sr-only" role="status">
          {t.count > 0 ? `سبد خرید: ${fa(t.count)} قلم، ${money(t.total)}` : 'سبد خرید خالی است'}
        </p>
      </aside>
    </>
  );
}

export function mountCart(): void {
  const root = document.getElementById('cart-root');
  if (root) createRoot(root).render(<App />);
}
