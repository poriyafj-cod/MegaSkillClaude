import { useEffect, useMemo } from 'react'
import { PIECES, byId, faMoney } from '../data/pieces'
import { go, useReveal } from '../lib/hooks'
import { PieceCard } from '../ui/Chrome'
import { ArrowIcon, RotateIcon } from '../ui/Icons'

export default function Piece({ piece, view, setView, spin, setSpin, cart }) {
  const ref = useReveal()
  const related = useMemo(() => {
    const same = PIECES.filter((p) => p.id !== piece.id && p.category === piece.category)
    const others = PIECES.filter((p) => p.id !== piece.id && p.category !== piece.category)
    return [...same, ...others].slice(0, 3)
  }, [piece.id, piece.category])

  useEffect(() => {
    setSpin(false)
    setView('front')
  }, [piece.id, setSpin, setView])

  const inCart = cart.has(piece.id)

  return (
    <main className="piece-page" ref={ref}>
      <div className="shell">
        <div className="row" style={{ marginBottom: 14, justifyContent: 'space-between' }}>
          <div className="row" style={{ gap: 8 }}>
            <a className="btn btn-ghost btn-sm" href="#/shop">
              <ArrowIcon width={16} height={16} style={{ transform: 'rotate(180deg)' }} />
              فروشگاه
            </a>
            <a className="btn btn-ghost btn-sm" href="#/hall">
              نمایشگاه
            </a>
          </div>
          <span className="muted">
            {piece.origin} · {piece.dims}
          </span>
        </div>

        <div className="piece-layout">
          {/* صحنه */}
          <section className="stage" aria-label="نمای سه‌بعدی اثر">
            <div className="stage-controls">
              <button
                className={`btn${view === 'front' && !spin ? ' on' : ''}`}
                onClick={() => {
                  setSpin(false)
                  setView('front')
                }}
              >
                رو
              </button>
              <button
                className={`btn${view === 'back' && !spin ? ' on' : ''}`}
                onClick={() => {
                  setSpin(false)
                  setView('back')
                }}
              >
                پشت
              </button>
              {piece.kind === 'rug' && (
                <button
                  className={`btn${view === 'floor' ? ' on' : ''}`}
                  onClick={() => {
                    setSpin(false)
                    setView('floor')
                  }}
                >
                  پهن روی زمین
                </button>
              )}
              <button
                className={`btn${spin ? ' on' : ''}`}
                onClick={() => setSpin((s) => !s)}
                aria-pressed={spin}
              >
                <RotateIcon width={15} height={15} />
                {spin ? 'توقف چرخش' : 'چرخش خودکار'}
              </button>
            </div>
            <p className="stage-caption">
              دوربین در سالن حرکت می‌کند؛ این اثر با ابعاد واقعی {piece.dims} ساخته شده است.
              {piece.kind === 'rug' ? ' «پشت» و «پهن روی زمین» همان کارهایی است که در آتلیه با فرش می‌کنیم.' : ''}
            </p>
          </section>

          {/* پنل اطلاعات */}
          <section className="piece-panel panel">
            <div>
              <span className="kicker">{piece.latin}</span>
              <h1 className="piece-title">{piece.name}</h1>
              <p className="piece-tagline" style={{ marginTop: 8 }}>
                {piece.tagline}
              </p>
            </div>

            <div className="price-row">
              <span className="price-main">{faMoney(piece.price)}</span>
              <span className="price-note">قیمت نمونه</span>
            </div>

            <div className="add-row">
              <button
                className="btn btn-gold"
                onClick={() => (inCart ? cart.remove(piece.id) : cart.add(piece.id))}
              >
                {inCart ? 'در سبد — برداشتن' : 'افزودن به سبد'}
              </button>
              <button className="btn btn-ghost" onClick={() => go('#/contact')}>
                پرسش پیش از خرید
              </button>
            </div>

            <table className="spec-table">
              <tbody>
                <tr>
                  <th>ساخت</th>
                  <td>{piece.origin}</td>
                </tr>
                <tr>
                  <th>ابعاد</th>
                  <td>{piece.dims}</td>
                </tr>
                <tr>
                  <th>همراه اثر</th>
                  <td>شناسنامهٔ اصالت با شمارهٔ یکتا</td>
                </tr>
                <tr>
                  <th>ارسال</th>
                  <td>۳۵۰٬۰۰۰ تومان، بیمه‌شده</td>
                </tr>
              </tbody>
            </table>

            <div>
              <h3 className="block-title">این اثر</h3>
              <p className="block-text">{piece.story}</p>
            </div>

            <div className="place-grid">
              <div className="place-card yes">
                <h4>جایش کجاست</h4>
                <p>{piece.place}</p>
              </div>
              <div className="place-card no">
                <h4>جایش کجا نیست</h4>
                <p>{piece.notPlace}</p>
              </div>
            </div>

            <div>
              <h3 className="block-title">از نزدیک</h3>
              <ul className="detail-list">
                {piece.details.map((d) => (
                  <li key={d.t}>
                    <b>{d.t}</b>
                    <span>{d.d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="block-title">پرسش‌های این اثر</h3>
              <div className="faq">
                {piece.faq.map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </div>

        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="section-head reveal">
            <span className="kicker">Also in the hall</span>
            <h2 className="section-title">آثار دیگر</h2>
          </div>
          <div className="grid-pieces">
            {related.map((p) => (
              <PieceCard key={p.id} piece={p} />
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
