import { useMemo, useState } from 'react'
import { byId, faMoney } from '../data/pieces'
import { useReveal } from '../lib/hooks'

const FAQ = [
  {
    q: 'شناسنامهٔ اصالت چه چیزی را نشان می‌دهد؟',
    a: 'نام استادکار، شهر، تاریخ ساخت و شمارهٔ یکتای اثر. این برگه همراه خود اثر فرستاده می‌شود.',
  },
  {
    q: 'اثری که می‌رسد دقیقاً شبیه مدل سه‌بعدی است؟',
    a: 'فرم، ابعاد و نقش یکی است. ولی کار دست است؛ رنگ پشم، سایهٔ لعاب و ضخامت خط در هر نمونه کمی فرق می‌کند.',
  },
  { q: 'هزینهٔ ارسال چقدر است؟', a: '۳۵۰٬۰۰۰ تومان برای هر سفارش. از ۲۵ میلیون تومان به بالا رایگان است.' },
  {
    q: 'اگر با آنچه دیدم فرق داشت؟',
    a: 'تا ۷ روز پس از تحویل می‌توانید اثر را به دلیل مغایرت برگردانید.',
  },
]

export default function Contact({ cart }) {
  const ref = useReveal()
  const [name, setName] = useState('')
  const [pieceId, setPieceId] = useState('')
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState(false)

  const message = useMemo(() => {
    const piece = pieceId ? byId(pieceId) : null
    return [
      'سلام، دربارهٔ این اثر پرسش دارم:',
      piece ? `• ${piece.name} — ${faMoney(piece.price)}` : '• (اثر مشخص نشده)',
      name ? `از طرف: ${name}` : '',
      note ? `پرسش: ${note}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  }, [name, pieceId, note])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="page" ref={ref}>
      <div className="shell">
        <div className="section-head reveal">
          <span className="kicker">Contact</span>
          <h2 className="section-title">تماس</h2>
          <p className="section-sub">
            اصفهان، خیابان چهارباغ (نشانی نمونه). شمارهٔ تماس و شبکه‌های اجتماعی هنوز در این
            نسخهٔ پیش‌نمایش ثبت نشده‌اند.
          </p>
        </div>

        <div className="two-col">
          <div className="panel reveal" style={{ padding: 'clamp(20px, 4vw, 32px)' }}>
            <h3 className="block-title">پیامتان را آماده کنید</h3>
            <p className="form-note" style={{ marginTop: 0, marginBottom: 16 }}>
              متن در همین مرورگر ساخته می‌شود و به جایی فرستاده نمی‌شود، مگر خودتان آن را بفرستید.
            </p>
            <div className="stack">
              <div className="field">
                <label htmlFor="c-name">نام</label>
                <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="نام شما" />
              </div>
              <div className="field">
                <label htmlFor="c-piece">اثر</label>
                <select
                  id="c-piece"
                  value={pieceId}
                  onChange={(e) => setPieceId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid rgba(244,239,230,.08)',
                    background: 'rgba(0,0,0,.32)',
                    color: 'var(--fg)',
                    font: 'inherit',
                    fontSize: '.9rem',
                  }}
                >
                  <option value="">همهٔ آثار / پرسش عمومی</option>
                  {['isfahan-carpet', 'qom-silk', 'copper-nut-set', 'khatam-box'].map((id) => {
                    const p = byId(id)
                    return (
                      <option key={id} value={id}>
                        {p.name}
                      </option>
                    )
                  })}
                </select>
              </div>
              <div className="field">
                <label htmlFor="c-note">پرسش</label>
                <textarea
                  id="c-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="مثلاً: آیا این قلیچه قلع‌اندود است؟"
                />
              </div>
              <button className="btn btn-gold" onClick={copy}>
                {copied ? 'متن کپی شد' : 'کپی متن پیام'}
              </button>
              {cart.count > 0 && (
                <p className="form-note">
                  در سبد شما {new Intl.NumberFormat('fa-IR').format(cart.count)} اثر هست؛ متن سفارش را
                  از سبد کپی کنید.
                </p>
              )}
            </div>
          </div>

          <div className="reveal">
            <h3 className="block-title">پرسش‌های رایج</h3>
            <div className="faq">
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
              <details>
                <summary>پرداخت آنلاین دارید؟</summary>
                <p>در این نسخهٔ پیش‌نمایش نه. قیمت‌ها نمونه‌اند و هیچ تراکنشی انجام نمی‌شود.</p>
              </details>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
