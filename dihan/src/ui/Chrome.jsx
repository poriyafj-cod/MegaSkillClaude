import { useEffect, useState } from 'react'
import { CATEGORIES, PIECES, byId, faMoney } from '../data/pieces'
import { go, useStuck } from '../lib/hooks'
import { CartIcon, MenuIcon, CloseIcon, ArrowIcon } from './Icons'

const NAV = [
  { hash: '#/', label: 'خانه', match: 'home' },
  { hash: '#/hall', label: 'نمایشگاه', match: 'hall' },
  { hash: '#/shop', label: 'فروشگاه', match: 'shop' },
  { hash: '#/about', label: 'آتلیه', match: 'about' },
  { hash: '#/contact', label: 'تماس', match: 'contact' },
]

export function Header({ route, cartCount, onOpenCart }) {
  const stuck = useStuck(20)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menu])

  return (
    <>
      <header className={`header${stuck ? ' is-stuck' : ''}`}>
        <div className="shell header-inner">
          <a className="brand" href="#/" aria-label="دیهان، صفحهٔ اصلی">
            <span className="brand-fa">دیهان</span>
            <span className="brand-latin">Dihan Atelier</span>
          </a>

          <nav className="nav" aria-label="ناوبری اصلی">
            {NAV.map((n) => (
              <a
                key={n.hash}
                href={n.hash}
                className={route.name === n.match ? 'active' : ''}
                aria-current={route.name === n.match ? 'page' : undefined}
              >
                {n.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <button className="icon-btn" onClick={onOpenCart} aria-label={`سبد خرید، ${cartCount} اثر`}>
              <CartIcon />
              {cartCount > 0 && <span className="cart-count">{new Intl.NumberFormat('fa-IR').format(cartCount)}</span>}
            </button>
            <button
              className="icon-btn menu-btn"
              onClick={() => setMenu(true)}
              aria-label="باز کردن فهرست"
              aria-expanded={menu}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="فهرست">
          <div className="mobile-menu-head">
            <span className="brand-fa">دیهان</span>
            <button className="icon-btn" onClick={() => setMenu(false)} aria-label="بستن فهرست">
              <CloseIcon />
            </button>
          </div>
          <nav className="mobile-nav">
            {NAV.map((n) => (
              <a key={n.hash} href={n.hash} onClick={() => setMenu(false)}>
                {n.label}
                <ArrowIcon />
              </a>
            ))}
          </nav>
          <div className="mobile-menu-foot">
            <p>۱۴ اثر دستباف و دست‌ساز، با ابعاد واقعی در سالن سه‌بعدی.</p>
            <button className="btn btn-gold" onClick={() => { setMenu(false); go('#/shop') }}>
              دیدن همهٔ آثار
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export function Footer({ onToggleMotion, motionOn }) {
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ marginBottom: 10 }}>
              <span className="brand-fa">دیهان</span>
              <span className="brand-latin">Dihan Atelier</span>
            </div>
            <p>
              آتلیهٔ صنایع دستی ایران؛ فرش، قلیچه، گلیم، تابلوفرش، مفرق، مس، سفال، مینا و خاتم.
              هر اثر با ابعاد واقعی در سالن سه‌بعدی ساخته شده است.
            </p>
          </div>
          <div>
            <h5>فروشگاه</h5>
            <ul>
              {CATEGORIES.filter((c) => c.id !== 'all').slice(0, 5).map((c) => (
                <li key={c.id}>
                  <a href="#/shop">{c.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h5>آتلیه</h5>
            <ul>
              <li><a href="#/about">دربارهٔ دیهان</a></li>
              <li><a href="#/shop">همهٔ ۱۴ اثر</a></li>
              <li><a href="#/contact">تماس</a></li>
              <li><a href="#/contact">ارسال و بازگشت</a></li>
            </ul>
          </div>
          <div>
            <h5>وضعیت</h5>
            <ul>
              <li><a href="#/contact">شناسنامهٔ اصالت</a></li>
              <li><a href="#/contact">پرسش‌های رایج</a></li>
              <li>
                <button className="link-btn" onClick={onToggleMotion}>
                  {motionOn ? 'توقف انیمیشن‌ها' : 'روشن کردن انیمیشن‌ها'}
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-note">
          <span>© ۱۴۰۵ دیهان — همهٔ قیمت‌ها و موجودی‌ها در این نسخهٔ پیش‌نمایش «نمونه» هستند.</span>
          <span>ساخته‌شده با WebGL؛ بدون ردیاب و بدون کلید محرمانه در کلاینت.</span>
        </div>
      </div>
    </footer>
  )
}

export function PieceCard({ piece, badge }) {
  return (
    <a className="piece-card reveal" href={piece.href} aria-label={`${piece.name} — ${piece.dims}`}>
      <div className={`piece-media${piece.swatch ? ' is-swatch' : ''}`}>
        <img src={piece.image} alt={piece.name} loading="lazy" decoding="async" />
        <span className="piece-badge">
          {piece.swatch
            ? 'بافت اثر'
            : (badge || CATEGORIES.find((c) => c.id === piece.category)?.label || '').replace('فرش و قلیچه', 'دستباف')}
        </span>
        {piece.swatch && <span className="swatch-note">مدل سه‌بعدی در صفحهٔ اثر</span>}
      </div>
      <div className="piece-body">
        <h3 className="piece-name">{piece.name}</h3>
        <div className="piece-meta">
          {piece.origin} · {piece.dims}
        </div>
        <div className="piece-price">
          {faMoney(piece.price)}
          <small>نمونه</small>
        </div>
      </div>
    </a>
  )
}

export function CartDrawer({ open, items, onClose, onRemove, onClear }) {
  const pieces = items.map((i) => byId(i.id)).filter(Boolean)
  const total = pieces.reduce((s, p) => s + p.price, 0)
  const shipping = pieces.length === 0 || total >= 25000000 ? 0 : 350000
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const copyOrder = async () => {
    const text = [
      'سفارش نمونه از دیهان:',
      ...pieces.map((p) => `• ${p.name} — ${faMoney(p.price)}`),
      `جمع: ${faMoney(total + shipping)}`,
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <div className={`scrim${open ? ' open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`drawer${open ? ' open' : ''}`} aria-hidden={!open} aria-label="سبد خرید">
        <div className="drawer-head">
          <h3>سبد شما</h3>
          <button className="icon-btn" onClick={onClose} aria-label="بستن سبد">
            <CloseIcon />
          </button>
        </div>
        <div className="drawer-body">
          {pieces.length === 0 ? (
            <div className="empty">
              سبد خالی است.
              <br />
              از سالن سه‌بعدی یا فهرست فروشگاه یک اثر انتخاب کنید.
            </div>
          ) : (
            pieces.map((p) => (
              <div className="cart-item" key={p.id}>
                <img src={p.image} alt="" />
                <div>
                  <h4>{p.name}</h4>
                  <span>{faMoney(p.price)}</span>
                </div>
                <button className="remove" onClick={() => onRemove(p.id)}>
                  برداشتن
                </button>
              </div>
            ))
          )}
        </div>
        <div className="drawer-foot">
          <div className="sum-row">
            <span>جمع آثار</span>
            <span>{faMoney(total)}</span>
          </div>
          <div className="sum-row">
            <span>ارسال</span>
            <span>{shipping === 0 ? (pieces.length ? 'رایگان' : '—') : faMoney(shipping)}</span>
          </div>
          <div className="sum-row total">
            <span>قابل پرداخت</span>
            <span>{faMoney(total + shipping)}</span>
          </div>
          <p className="form-note">
            این نسخهٔ پیش‌نمایش است و پرداختی انجام نمی‌شود. با دکمهٔ پایین، متن سفارش را در همین
            مرورگر کپی می‌کنید تا اگر خواستید برای آتلیه بفرستید.
          </p>
          <button className="btn btn-gold" onClick={copyOrder} disabled={!pieces.length}>
            {copied ? 'کپی شد' : 'کپی متن سفارش'}
          </button>
          {pieces.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={onClear}>
              خالی کردن سبد
            </button>
          )}
        </div>
      </aside>
    </>
  )
}

export { PIECES }
