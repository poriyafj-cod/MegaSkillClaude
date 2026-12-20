import { useEffect, useReducer, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { products, type Product } from '../lib/data';
import { fa, money } from '../lib/fa';
import { onEscape, trapFocus } from '../lib/ui';

const SUGGESTIONS = ['کراپ مشکی', 'تاپ سفید', 'تی‌شرت آستین بلند', 'تخفیف‌دار', 'سایز M'];

const match = (p: Product, q: string): boolean => {
  const hay = [p.name, p.cat_fa, p.desc, ...p.colors.map((c) => c.name), ...p.sizes.map((s) => s.label)].join(' ');
  return q.split(/\s+/).every((w) => hay.includes(w));
};

function App() {
  const bump = useReducer((x) => x + 1, 0)[1];
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<Element | null>(null);

  useEffect(() => {
    const onClick = (e: Event) => {
      const t = e.target as Element | null;
      if (t?.closest?.('[data-search-open]')) {
        openerRef.current = t.closest('[data-search-open]');
        setOpen(true);
        bump();
      }
    };
    const onOpen = () => {
      openerRef.current = document.activeElement;
      setOpen(true);
    };
    document.addEventListener('click', onClick);
    document.addEventListener('ara:search-open', onOpen);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('ara:search-open', onOpen);
    };
  }, [bump]);

  useEffect(() => {
    if (!open) return;
    const offEsc = onEscape(() => setOpen(false));
    const offTrap = panelRef.current ? trapFocus(panelRef.current, true) : () => {};
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    (window as unknown as { araScroll?: { stop(): void } }).araScroll?.stop();
    window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      offEsc();
      offTrap();
      document.body.style.overflow = prevOverflow;
      (window as unknown as { araScroll?: { start(): void } }).araScroll?.start();
      if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
    };
  }, [open]);

  if (!open) return null;

  const query = q.trim();
  const results = query ? products.filter((p) => match(p, query)).slice(0, 8) : [];

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="جست‌وجوی محصولات">
      <div className="search-panel" ref={panelRef}>
        <div className="search-bar">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="جست‌وجو: کراپ، تاپ، تی‌شرت، رنگ…"
            aria-label="عبارت جست‌وجو"
            autoComplete="off"
          />
          <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="بستن جست‌وجو">
            <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {!query && (
          <div className="search-sug" aria-label="پیشنهاد واژه‌ها">
            {SUGGESTIONS.map((s) => (
              <button type="button" key={s} onClick={() => setQ(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        {query && results.length === 0 && (
          <p className="search-empty">
            برای «{query}» محصولی نیست. پیشنهاد: <a href="shop.html?cat=crop">کراپ‌تاپ‌ها</a> یا{' '}
            <a href="shop.html?tag=sale">تخفیف‌دارها</a>.
          </p>
        )}

        {results.length > 0 && (
          <ul className="search-results">
            {results.map((p) => (
              <li key={p.slug}>
                <a href={`product.html?p=${p.slug}`}>
                  <img src={`/img/products/${p.slug}-480.webp`} alt="" width="56" height="70" loading="lazy" />
                  <span>
                    <span className="sr-name">{p.name}</span>
                    <br />
                    <span className="sr-cat">
                      {p.cat_fa} · {p.colors.map((c) => c.name).join('، ')}
                    </span>
                  </span>
                  <span className="sr-price">{money(p.price)}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="form-note" style={{ marginTop: 22 }}>
          جست‌وجو روی {fa(products.length)} محصول این نسخه انجام می‌شود — <a href="shop.html">دیدن همه در فروشگاه</a>
        </p>
      </div>
    </div>
  );
}

export function mountSearch(): void {
  const root = document.getElementById('search-root');
  if (root) createRoot(root).render(<App />);
}
