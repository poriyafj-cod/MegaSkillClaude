import { useMemo, useState } from 'react'
import { CATEGORIES, PIECES, faNum } from '../data/pieces'
import { go, useReveal } from '../lib/hooks'
import { PieceCard } from '../ui/Chrome'
import { ArrowIcon } from '../ui/Icons'

export default function Shop({ onSalon }) {
  const [cat, setCat] = useState('all')
  const [sort, setSort] = useState('curated')
  const ref = useReveal()

  const list = useMemo(() => {
    const base = cat === 'all' ? PIECES.slice() : PIECES.filter((p) => p.category === cat)
    if (sort === 'cheap') base.sort((a, b) => a.price - b.price)
    if (sort === 'pricey') base.sort((a, b) => b.price - a.price)
    if (sort === 'big') base.sort((a, b) => b.w * b.h - a.w * a.h)
    return base
  }, [cat, sort])

  return (
    <main className="page" ref={ref}>
      <div className="shell">
        <div className="section-head reveal">
          <span className="kicker">The Shop</span>
          <h2 className="section-title">فروشگاه</h2>
          <p className="section-sub">
            {faNum(PIECES.length)} اثر دست‌ساز. قیمت‌ها در این نسخهٔ پیش‌نمایش «نمونه» هستند و
            موجودی واقعی نیست. برای دیدن هر اثر از سه طرف، روی کارت آن بزنید.
          </p>
        </div>

        <div className="hall-cta panel reveal">
          <div>
            <h3>نمایشگاه سه‌بعدی را قدم بزنید</h3>
            <p>
              یک راهروی گالری با ۱۳ طاق کنار و طاق بزرگ انتها؛ با W/A/S/D راه بروید، با ماوس سر
              بچرخانید و روی هر اثر، دیدن از نزدیک را انتخاب کنید.
            </p>
          </div>
          <button className="btn btn-gold" onClick={onSalon}>
            ورود به نمایشگاه
            <ArrowIcon width={18} height={18} />
          </button>
        </div>

        <div className="shop-bar panel reveal">
          <div className="shop-bar-row">
            <div className="chips" role="tablist" aria-label="دسته‌بندی">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  className={`chip${cat === c.id ? ' on' : ''}`}
                  onClick={() => setCat(c.id)}
                  role="tab"
                  aria-selected={cat === c.id}
                >
                  {c.label}
                  <span style={{ opacity: 0.5, marginInlineStart: 6, fontSize: '0.72em' }}>
                    {faNum(c.id === 'all' ? PIECES.length : PIECES.filter((p) => p.category === c.id).length)}
                  </span>
                </button>
              ))}
            </div>
            <div className="chips" role="group" aria-label="ترتیب">
              {[
                ['curated', 'چیدمان آتلیه'],
                ['cheap', 'ارزان‌ترین'],
                ['pricey', 'گران‌ترین'],
                ['big', 'بزرگ‌ترین'],
              ].map(([id, label]) => (
                <button key={id} className={`chip${sort === id ? ' on' : ''}`} onClick={() => setSort(id)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="shop-bar-row">
            <span className="shop-count">{faNum(list.length)} اثر نمایش داده شد</span>
            <button className="btn btn-ghost btn-sm" onClick={() => go('#/hall')}>
              دیدن در نمایشگاه
            </button>
          </div>
        </div>

        <div className="grid-pieces">
          {list.map((p) => (
            <PieceCard key={p.id} piece={p} />
          ))}
        </div>

        <p className="muted" style={{ marginTop: 26 }}>
          ارسال ۳۵۰٬۰۰۰ تومان و بیمه‌شده؛ از ۲۵ میلیون تومان به بالا رایگان. مرجوعی تا ۷ روز پس از
          تحویل، در صورت مغایرت با آنچه دیده‌اید. هر اثر با شناسنامهٔ اصالت و شمارهٔ یکتا فرستاده
          می‌شود.
        </p>
      </div>
    </main>
  )
}
