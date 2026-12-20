import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as cart from '../lib/cart';
import { bySlug, site } from '../lib/data';
import { money } from '../lib/fa';
import { copyText } from '../lib/ui';

function App() {
  const [t, setT] = useState(cart.totals());
  useEffect(() => cart.subscribe(() => setT(cart.totals())), []);

  if (t.count === 0) {
    return (
      <p className="empty-order">
        هنوز چیزی در سبد نیست — از <a href="shop.html">فروشگاه</a> شروع کن.
      </p>
    );
  }

  const summary = cart.summaryText();
  const mailto = `mailto:${site.contact.email}?subject=${encodeURIComponent('سفارش از سایت آرا')}&body=${encodeURIComponent(summary)}`;

  return (
    <div>
      <p className="kicker">خلاصهٔ سبد تو</p>
      <ul className="os-lines">
        {cart.getItems().map((i) => {
          const p = bySlug(i.slug);
          if (!p) return null;
          return (
            <li key={`${i.slug}-${i.color}-${i.size}`}>
              <span>
                {p.name} · {i.color} · {i.size} × {i.qty}
              </span>
              <span>{money(p.price * i.qty)}</span>
            </li>
          );
        })}
      </ul>
      <div className="os-total">
        <span>قابل پرداخت</span>
        <span>{money(t.total)}</span>
      </div>
      <div className="os-actions">
        <button type="button" className="btn btn-primary" onClick={() => copyText(summary)}>
          کپی خلاصهٔ سفارش
        </button>
        <a className="btn btn-ghost" href={mailto}>
          ارسال با ایمیل‌باز
        </a>
      </div>
      <p className="form-note" style={{ marginTop: 12 }}>
        این سایت نمونه است؛ سفارشی ثبت نمی‌شود. خلاصه را کپی و با تلفن/تلگرام نمونهٔ بالا پیگیری کن.
      </p>
    </div>
  );
}

export function mountOrderSummary(): void {
  const root = document.querySelector<HTMLElement>('[data-order-root]');
  if (root) createRoot(root).render(<App />);
}
